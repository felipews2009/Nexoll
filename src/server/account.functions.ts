import { createServerFn } from "@tanstack/react-start";
import { canParticipate } from "~/domain/auth/age";
import { unexpectedError } from "~/domain/auth/messages";
import { ageSchema, profileSchema } from "~/domain/auth/schemas";
import { done, fail, withUser, type Result } from "./session";

export const updateProfile = createServerFn({ method: "POST" })
  .validator((input: unknown) => input)
  .handler(async ({ data }): Promise<Result> => {
    const parsed = profileSchema.safeParse(data);
    if (!parsed.success) return fail(parsed.error.issues[0]?.message ?? "Confira os dados.");
    const input = parsed.data;
    return withUser(async (supabase, user) => {
      const { data: current } = await supabase.rpc("my_profile");
      if (input.isPublic && !canParticipate(current?.age_range ?? null)) {
        return fail("Até os 16 anos o perfil é sempre privado.");
      }
      const { error } = await supabase
        .from("profiles")
        .update({
          username: input.username,
          display_name: input.displayName,
          school: input.school,
          state: input.state,
          grade: input.grade,
          bio: input.bio,
          interests: input.interests,
          is_public: input.isPublic,
        })
        .eq("id", user.id);
      if (error?.code === "23505") return fail("Esse nome de usuário já está em uso.");
      return error ? fail(unexpectedError) : done;
    });
  });

export const setAgeRange = createServerFn({ method: "POST" })
  .validator((input: unknown) => input)
  .handler(async ({ data }): Promise<Result> => {
    const parsed = ageSchema.safeParse(data);
    if (!parsed.success || parsed.data.ageRange === "ate_12") {
      return fail("Escolha a sua faixa de idade.");
    }
    const { ageRange } = parsed.data;
    return withUser(async (supabase, user) => {
      const { error } = await supabase
        .from("profiles")
        .update({ age_range: ageRange })
        .eq("id", user.id);
      return error ? fail("A faixa de idade não pode ser aumentada depois de informada.") : done;
    });
  });

export const deleteAccount = createServerFn({ method: "POST" }).handler(async (): Promise<Result> =>
  withUser(async (supabase) => {
    const { error } = await supabase.rpc("delete_my_account");
    if (error) return fail(unexpectedError);
    // O usuário já não existe; isto serve para apagar os cookies.
    await supabase.auth.signOut({ scope: "local" });
    return done;
  }),
);
