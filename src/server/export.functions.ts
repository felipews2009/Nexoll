import { createServerFn } from "@tanstack/react-start";
import { unexpectedError } from "~/domain/auth/messages";
import { fail, withUser, type Result } from "./session";

/** Devolve em JSON tudo o que está ligado à conta. O RLS limita cada consulta. */
export const exportData = createServerFn({ method: "POST" }).handler(
  async (): Promise<Result<{ json: string }>> =>
    withUser(async (supabase, { id, email }) => {
      const queries = {
        perfil: supabase.rpc("my_profile"),
        estante: supabase.from("shelf_entries").select("*").eq("user_id", id),
        colecoes: supabase.from("shelf_collections").select("*").eq("user_id", id),
        itens_das_colecoes: supabase.from("collection_entries").select("*").eq("user_id", id),
        lembretes: supabase.from("reminder_settings").select("*").eq("user_id", id),
        lembretes_vistos: supabase.from("reminder_reads").select("*").eq("user_id", id),
        metas: supabase.from("goals").select("*").eq("user_id", id),
        sugestoes: supabase.from("suggestions").select("*").eq("user_id", id),
        publicacoes: supabase.from("posts").select("*").eq("author_id", id),
        comentarios: supabase.from("comments").select("*").eq("author_id", id),
        reacoes: supabase.from("post_reactions").select("*").eq("user_id", id),
        aplausos: supabase.from("achievement_applause").select("*").eq("user_id", id),
        seguindo: supabase.from("follows").select("*").eq("follower_id", id),
        denuncias: supabase.from("reports").select("*").eq("reporter_id", id),
        moderacao: supabase.from("moderation_log").select("*").eq("subject_id", id),
      };
      const entries = await Promise.all(
        Object.entries(queries).map(async ([name, query]) => {
          const { data, error } = await query;
          return { name, data, error };
        }),
      );
      // Exportação incompleta não é entregue como se fosse completa.
      if (entries.some((entry) => entry.error)) return fail(unexpectedError);
      const content = Object.fromEntries(entries.map((entry) => [entry.name, entry.data]));
      const json = JSON.stringify({ email, ...content }, null, 2);
      return { ok: true, data: { json } };
    }),
);
