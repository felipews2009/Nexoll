import { createServerFn } from "@tanstack/react-start";
import { suggestionSchema } from "~/domain/admin/suggestion";
import { userAction, writeError } from "./community";
import { done, fail, withUser } from "./session";

export type MySuggestion = { id: string; title: string; status: string };

export const getMySuggestions = createServerFn({ method: "GET" }).handler(
  async (): Promise<MySuggestion[]> => {
    const result = await withUser<MySuggestion[]>(async (supabase, { id }) => {
      const { data, error } = await supabase
        .from("suggestions")
        .select("id, title, status")
        .eq("user_id", id)
        .order("created_at", { ascending: false })
        .limit(20);
      return error ? fail("Não foi possível carregar as suas sugestões.") : { ok: true, data };
    });
    return result.ok ? result.data : [];
  },
);

export const sendSuggestion = createServerFn({ method: "POST" })
  .validator((input: Record<string, unknown>) => input)
  .handler(({ data }) =>
    userAction(suggestionSchema, data, async (supabase, userId, input) => {
      const { error } = await supabase.from("suggestions").insert({
        user_id: userId,
        title: input.title,
        official_url: input.officialUrl,
        category: input.category,
        areas: input.areas,
        deadline: input.deadline || null,
        description: input.description,
      });
      return error ? writeError(error) : done;
    }),
  );
