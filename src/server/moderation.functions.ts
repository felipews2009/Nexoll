import { createServerFn } from "@tanstack/react-start";
import { closeReportSchema, moderateSchema } from "~/domain/community/community";
import { isStaff, userAction, writeError } from "./community";
import { done, fail, withUser } from "./session";

export type PendingItem = {
  kind: "post" | "comment";
  id: string;
  title: string;
  body: string;
  /** Por que o filtro automático segurou. */
  heldReason: string | null;
  /** Versão lida pelo moderador; a decisão é recusada se o texto mudar. */
  seen: string;
};
export type ReportItem = {
  id: string;
  reason: string;
  target: string;
  content: { kind: "post" | "comment"; id: string; seen: string } | null;
};
export type AppealItem = {
  logId: string;
  kind: "post" | "comment";
  id: string | null;
  reason: string;
  appeal: string;
  seen: string | null;
};
export type Queue = { pending: PendingItem[]; reports: ReportItem[]; appeals: AppealItem[] };

const loadError = "Não foi possível carregar a fila de moderação.";

/** Devolve null para quem não modera. Quem protege os dados é o RLS. */
export const getQueue = createServerFn({ method: "GET" }).handler(
  async (): Promise<Queue | null> => {
    const result = await withUser<Queue | null>(async (supabase, { id }) => {
      if (!(await isStaff(supabase, id))) return { ok: true, data: null };

      const [posts, comments, reports, log] = await Promise.all([
        supabase
          .from("posts")
          .select("id, title, body, held_reason, updated_at")
          .eq("status", "pendente")
          .order("created_at"),
        supabase
          .from("comments")
          .select("id, body, held_reason, updated_at")
          .eq("status", "pendente")
          .order("created_at"),
        supabase
          .from("reports")
          .select("id, reason, post_id, comment_id, profile_id")
          .eq("status", "aberta")
          .order("created_at"),
        supabase
          .from("moderation_log")
          .select("id, post_id, comment_id, action, reason, appeal_text, appealed_at")
          .order("created_at", { ascending: false })
          .limit(200),
      ]);
      if (posts.error || comments.error || reports.error || log.error) return fail(loadError);

      const ids = (key: "post_id" | "comment_id" | "profile_id") =>
        reports.data.flatMap((row) => (row[key] ? [row[key]] : []));
      const [reportedPosts, reportedComments, reportedProfiles] = await Promise.all([
        supabase.from("posts").select("id, title, body, updated_at").in("id", ids("post_id")),
        supabase.from("comments").select("id, body, updated_at").in("id", ids("comment_id")),
        supabase.from("profiles").select("id, username").in("id", ids("profile_id")),
      ]);

      const logged = (key: "post_id" | "comment_id") =>
        log.data.flatMap((row) => (row[key] ? [row[key]] : []));
      const [appealedPosts, appealedComments] = await Promise.all([
        supabase.from("posts").select("id, updated_at").in("id", logged("post_id")),
        supabase.from("comments").select("id, updated_at").in("id", logged("comment_id")),
      ]);
      const versions = [...(appealedPosts.data ?? []), ...(appealedComments.data ?? [])];

      return {
        ok: true,
        data: {
          pending: [
            ...posts.data.map(({ updated_at, held_reason, ...post }) => ({
              kind: "post" as const,
              ...post,
              heldReason: held_reason,
              seen: updated_at,
            })),
            ...comments.data.map((comment) => ({
              kind: "comment" as const,
              id: comment.id,
              title: "Comentário",
              body: comment.body,
              heldReason: comment.held_reason,
              seen: comment.updated_at,
            })),
          ],
          reports: reports.data.map((row) => {
            const post = reportedPosts.data?.find((item) => item.id === row.post_id);
            const comment = reportedComments.data?.find((item) => item.id === row.comment_id);
            const profile = reportedProfiles.data?.find((item) => item.id === row.profile_id);
            return {
              id: row.id,
              reason: row.reason,
              target: post
                ? `Publicação: ${post.title} — ${post.body}`
                : comment
                  ? `Comentário: ${comment.body}`
                  : profile
                    ? `Perfil: @${profile.username}`
                    : "Perfil privado",
              content: post
                ? { kind: "post" as const, id: post.id, seen: post.updated_at }
                : comment
                  ? { kind: "comment" as const, id: comment.id, seen: comment.updated_at }
                  : null,
            };
          }),
          // Recurso aberto: a última decisão sobre o conteúdo ainda é a contestada.
          appeals: log.data.flatMap((row, index) => {
            const latest = log.data.findIndex(
              (other) => other.post_id === row.post_id && other.comment_id === row.comment_id,
            );
            if (!row.appealed_at || latest !== index) return [];
            return [
              {
                logId: row.id,
                kind: row.post_id ? ("post" as const) : ("comment" as const),
                id: row.post_id ?? row.comment_id,
                reason: row.reason,
                appeal: row.appeal_text ?? "",
                seen:
                  versions.find((item) => item.id === (row.post_id ?? row.comment_id))
                    ?.updated_at ?? null,
              },
            ];
          }),
        },
      };
    });
    if (!result.ok) throw new Error(result.message);
    return result.data;
  },
);

const raw = (input: Record<string, unknown>) => input;

export const moderate = createServerFn({ method: "POST" })
  .validator(raw)
  .handler(({ data }) =>
    userAction(moderateSchema, data, async (supabase, _userId, input) => {
      const { error } = await supabase.rpc("moderate_content", {
        p_kind: input.kind,
        p_id: input.id,
        p_action: input.action,
        p_reason: input.reason,
        p_seen: input.seen,
      });
      if (error?.message === "conteudo_alterado") {
        return fail("O texto mudou depois que você abriu a página. Recarregue e leia de novo.");
      }
      return error ? writeError(error) : done;
    }),
  );

export const closeReport = createServerFn({ method: "POST" })
  .validator(closeReportSchema)
  .handler(({ data }) =>
    userAction(closeReportSchema, data, async (supabase, _userId, input) => {
      const { error } = await supabase
        .from("reports")
        .update({ status: input.status })
        .eq("id", input.id);
      return error ? writeError(error) : done;
    }),
  );
