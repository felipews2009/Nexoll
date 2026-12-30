import { createServerFn } from "@tanstack/react-start";
import { suggestionSchema } from "~/domain/admin/suggestion";
import { userAction, writeError } from "./community";
import { done } from "./session";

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
