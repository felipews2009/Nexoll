import { createServerFn } from "@tanstack/react-start";
import { setResponseHeader } from "@tanstack/react-start/server";
import { canParticipate } from "~/domain/auth/age";
import {
  commentSchema,
  contentSchema,
  feedPageSize,
  parseFeedSearch,
  postSchema,
  reactionSchema,
  reportSchema,
  type PostType,
} from "~/domain/community/community";
import { isStaff, userAction, writeError } from "./community";
import { done, type Result } from "./session";
import { createSupabase, hasSessionCookie } from "./supabase";

export type Author = { username: string; displayName: string } | null;
export type FeedComment = {
  id: string;
  body: string;
  author: Author;
  own: boolean;
};
export type FeedPost = {
  id: string;
  type: PostType;
  title: string;
  body: string;
  createdAt: string;
  author: Author;
  own: boolean;
  reactions: number;
  reacted: boolean;
  comments: FeedComment[];
};
export type Feed = {
  available: boolean;
  signedIn: boolean;
  canPost: boolean;
  suspended: boolean;
  staff: boolean;
  hasNext: boolean;
  posts: FeedPost[];
};

const loadError = "Não foi possível carregar a comunidade.";

export const getFeed = createServerFn({ method: "GET" })
  .validator((input: Record<string, unknown>) => input)
  .handler(async ({ data }): Promise<Feed> => {
    const empty: Feed = {
      available: false,
      signedIn: false,
      canPost: false,
      suspended: false,
      staff: false,
      hasNext: false,
      posts: [],
    };
    const supabase = createSupabase();
    if (!supabase) return empty;
    const search = parseFeedSearch(data);

    let viewerId: string | null = null;
    let canPost = false;
    let suspended = false;
    let staff = false;
    if (hasSessionCookie()) {
      setResponseHeader("Cache-Control", "private, no-store");
      viewerId = (await supabase.auth.getUser()).data.user?.id ?? null;
      if (viewerId) {
        const profile = await supabase.rpc("my_profile");
        canPost = (await supabase.rpc("can_participate")).data === true;
        suspended = !canPost && canParticipate(profile.data?.age_range ?? null);
        staff = await isStaff(supabase, viewerId);
      }
    }

    const from = ((search.pagina ?? 1) - 1) * feedPageSize;
    let query = supabase
      .from("posts")
      .select("id, type, title, body, created_at, author_id")
      .eq("status", "publicado");
    if (search.tipo) query = query.eq("type", search.tipo);
    // Um item a mais diz se existe próxima página.
    const posts = await query
      .order("created_at", { ascending: false })
      .range(from, from + feedPageSize);
    if (posts.error) throw new Error(loadError);
    const page = posts.data.slice(0, feedPageSize);
    const ids = page.map((post) => post.id);

    const [comments, counts, mine] = await Promise.all([
      supabase
        .from("comments")
        .select("id, post_id, body, author_id")
        .in("post_id", ids)
        .eq("status", "publicado")
        .order("created_at"),
      supabase.rpc("post_reaction_counts", { p_posts: ids }),
      viewerId ? supabase.from("post_reactions").select("post_id").eq("user_id", viewerId) : null,
    ]);
    if (comments.error || counts.error || mine?.error) throw new Error(loadError);

    // O RLS só devolve perfis públicos (e o próprio): os demais ficam anônimos.
    const authorIds = [...new Set([...page, ...comments.data].map((row) => row.author_id))];
    const profiles = await supabase
      .from("profiles")
      .select("id, username, display_name")
      .in("id", authorIds)
      .eq("is_public", true);
    if (profiles.error) throw new Error(loadError);
    const author = (id: string): Author => {
      const profile = profiles.data.find((row) => row.id === id);
      return profile ? { username: profile.username, displayName: profile.display_name } : null;
    };

    return {
      available: true,
      signedIn: viewerId !== null,
      canPost,
      suspended,
      staff,
      hasNext: posts.data.length > feedPageSize,
      posts: page.map((post) => ({
        id: post.id,
        type: post.type,
        title: post.title,
        body: post.body,
        createdAt: post.created_at,
        author: author(post.author_id),
        own: post.author_id === viewerId,
        reactions: Number(counts.data.find((row) => row.post_id === post.id)?.total ?? 0),
        reacted: mine?.data?.some((row) => row.post_id === post.id) ?? false,
        comments: comments.data
          .filter((comment) => comment.post_id === post.id)
          .map((comment) => ({
            id: comment.id,
            body: comment.body,
            author: author(comment.author_id),
            own: comment.author_id === viewerId,
          })),
      })),
    };
  });

/** "published" é falso quando o filtro segurou o texto para a moderação. */
const sent = (status: string | undefined): Result<{ published: boolean }> => ({
  ok: true,
  data: { published: status === "publicado" },
});

const raw = (input: Record<string, unknown>) => input;

export const createPost = createServerFn({ method: "POST" })
  .validator(raw)
  .handler(({ data }) =>
    userAction(postSchema, data, async (supabase, userId, input) => {
      const { data: rows, error } = await supabase
        .from("posts")
        .insert({ author_id: userId, ...input })
        .select("status");
      return error ? writeError(error) : sent(rows[0]?.status);
    }),
  );

export const createComment = createServerFn({ method: "POST" })
  .validator(raw)
  .handler(({ data }) =>
    userAction(commentSchema, data, async (supabase, userId, input) => {
      const { data: rows, error } = await supabase
        .from("comments")
        .insert({ post_id: input.postId, author_id: userId, body: input.body })
        .select("status");
      return error ? writeError(error) : sent(rows[0]?.status);
    }),
  );

export const setReaction = createServerFn({ method: "POST" })
  .validator(reactionSchema)
  .handler(({ data }) =>
    userAction(reactionSchema, data, async (supabase, userId, input) => {
      const { error } = input.on
        ? await supabase.from("post_reactions").insert({ post_id: input.postId, user_id: userId })
        : await supabase
            .from("post_reactions")
            .delete()
            .eq("post_id", input.postId)
            .eq("user_id", userId);
      return error && error.code !== "23505" ? writeError(error) : done;
    }),
  );

export const report = createServerFn({ method: "POST" })
  .validator(raw)
  .handler(({ data }) =>
    userAction(reportSchema, data, async (supabase, userId, input) => {
      const target = {
        post: { post_id: input.id },
        comment: { comment_id: input.id },
        profile: { profile_id: input.id },
      }[input.kind];
      const { error } = await supabase
        .from("reports")
        .insert({ reporter_id: userId, reason: input.reason, ...target });
      return error ? writeError(error) : done;
    }),
  );

export const deleteContent = createServerFn({ method: "POST" })
  .validator(contentSchema)
  .handler(({ data }) =>
    userAction(contentSchema, data, async (supabase, userId, input) => {
      const table = input.kind === "post" ? "posts" : "comments";
      const { error } = await supabase
        .from(table)
        .delete()
        .eq("id", input.id)
        .eq("author_id", userId);
      return error ? writeError(error) : done;
    }),
  );
