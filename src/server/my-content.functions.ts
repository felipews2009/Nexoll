import { createServerFn } from "@tanstack/react-start";
import { appealSchema, type ContentStatus } from "~/domain/community/community";
import { userAction } from "./community";
import { done, fail, withUser } from "./session";

const loadError = "Não foi possível carregar as suas publicações.";
const raw = (input: Record<string, unknown>) => input;

export type MyItem = {
  kind: "post" | "comment";
  id: string;
  text: string;
  status: ContentStatus;
  decision: { logId: string; reason: string; appealed: boolean } | null;
};

export const getMyContent = createServerFn({ method: "GET" }).handler(
  async (): Promise<MyItem[]> => {
    const result = await withUser<MyItem[]>(async (supabase, { id }) => {
      const [posts, comments, log] = await Promise.all([
        supabase
          .from("posts")
          .select("id, title, status")
          .eq("author_id", id)
          .order("created_at", { ascending: false }),
        supabase
          .from("comments")
          .select("id, body, status")
          .eq("author_id", id)
          .order("created_at", { ascending: false }),
        supabase
          .from("moderation_log")
          .select("id, post_id, comment_id, action, reason, appealed_at")
          .eq("subject_id", id)
          .order("created_at", { ascending: false }),
      ]);
      if (posts.error || comments.error || log.error) return fail(loadError);
      const decision = (kind: "post" | "comment", itemId: string): MyItem["decision"] => {
        const entry = log.data.find(
          (row) => (kind === "post" ? row.post_id : row.comment_id) === itemId,
        );
        if (!entry || entry.action !== "oculto") return null;
        return { logId: entry.id, reason: entry.reason, appealed: entry.appealed_at !== null };
      };
      return {
        ok: true,
        data: [
          ...posts.data.map((post) => ({
            kind: "post" as const,
            id: post.id,
            text: post.title,
            status: post.status,
            decision: decision("post", post.id),
          })),
          ...comments.data.map((comment) => ({
            kind: "comment" as const,
            id: comment.id,
            text: comment.body,
            status: comment.status,
            decision: decision("comment", comment.id),
          })),
        ],
      };
    });
    if (!result.ok) throw new Error(result.message);
    return result.data;
  },
);

export const appeal = createServerFn({ method: "POST" })
  .validator(raw)
  .handler(({ data }) =>
    userAction(appealSchema, data, async (supabase, _userId, input) => {
      const { error } = await supabase.rpc("appeal_moderation", {
        log_id: input.logId,
        message: input.message,
      });
      return error ? fail("Este recurso já foi enviado ou não está disponível.") : done;
    }),
  );
