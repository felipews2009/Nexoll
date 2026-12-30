import { createServerFn } from "@tanstack/react-start";
import { unexpectedError } from "~/domain/auth/messages";
import { applauseSchema, followSchema } from "~/domain/shelf/shelf";
import { done, fail, withUser, type Result } from "./session";

export const setFollow = createServerFn({ method: "POST" })
  .validator(followSchema)
  .handler(async ({ data }): Promise<Result> =>
    withUser(async (supabase, { id }) => {
      const { error } = data.on
        ? await supabase.from("follows").insert({ follower_id: id, followed_id: data.profileId })
        : await supabase
            .from("follows")
            .delete()
            .eq("follower_id", id)
            .eq("followed_id", data.profileId);
      if (error && error.code !== "23505") return fail("Não foi possível seguir este perfil.");
      return done;
    }),
  );

export const setApplause = createServerFn({ method: "POST" })
  .validator(applauseSchema)
  .handler(async ({ data }): Promise<Result> =>
    withUser(async (supabase, { id }) => {
      const { error } = data.on
        ? await supabase
            .from("achievement_applause")
            .insert({ entry_id: data.entryId, user_id: id })
        : await supabase
            .from("achievement_applause")
            .delete()
            .eq("entry_id", data.entryId)
            .eq("user_id", id);
      // 42501: o banco recusou pelas regras de idade.
      if (error?.code === "42501") return fail("Sua faixa etária ainda não permite aplaudir.");
      if (error && error.code !== "23505") return fail(unexpectedError);
      return done;
    }),
  );
