import { createServerFn } from "@tanstack/react-start";
import { unexpectedError } from "~/domain/auth/messages";
import { collectionSchema, idSchema, membershipSchema, renameSchema } from "~/domain/shelf/shelf";
import { done, fail, withUser, type Result } from "./session";

// Coleções são privadas: cada consulta filtra pelo dono, e o RLS garante o mesmo no banco.

function saveError(code: string, message: string) {
  if (code === "23505") return fail("Você já tem uma coleção com esse nome.");
  if (message.includes("limite_de_colecoes")) return fail("O limite é de 30 coleções.");
  return fail(unexpectedError);
}

export const createCollection = createServerFn({ method: "POST" })
  .validator((input: Record<string, unknown>) => input)
  .handler(async ({ data }): Promise<Result> => {
    const parsed = collectionSchema.safeParse(data);
    if (!parsed.success) return fail(parsed.error.issues[0]?.message ?? unexpectedError);
    return withUser(async (supabase, { id }) => {
      const { error } = await supabase
        .from("shelf_collections")
        .insert({ user_id: id, name: parsed.data.name });
      return error ? saveError(error.code, error.message) : done;
    });
  });

export const renameCollection = createServerFn({ method: "POST" })
  .validator((input: Record<string, unknown>) => input)
  .handler(async ({ data }): Promise<Result> => {
    const parsed = renameSchema.safeParse(data);
    if (!parsed.success) return fail(parsed.error.issues[0]?.message ?? unexpectedError);
    return withUser(async (supabase, { id }) => {
      const { error } = await supabase
        .from("shelf_collections")
        .update({ name: parsed.data.name })
        .eq("id", parsed.data.id)
        .eq("user_id", id);
      return error ? saveError(error.code, error.message) : done;
    });
  });

export const deleteCollection = createServerFn({ method: "POST" })
  .validator(idSchema)
  .handler(async ({ data }): Promise<Result> =>
    withUser(async (supabase, { id }) => {
      const { error } = await supabase
        .from("shelf_collections")
        .delete()
        .eq("id", data.id)
        .eq("user_id", id);
      return error ? fail(unexpectedError) : done;
    }),
  );

export const setMembership = createServerFn({ method: "POST" })
  .validator(membershipSchema)
  .handler(async ({ data }): Promise<Result> =>
    withUser(async (supabase, { id }) => {
      const row = { collection_id: data.collectionId, entry_id: data.entryId, user_id: id };
      const { error } = data.on
        ? await supabase.from("collection_entries").insert(row)
        : await supabase.from("collection_entries").delete().match(row);
      // Já estava na coleção: é o que a pessoa queria.
      if (error && error.code !== "23505") return fail(unexpectedError);
      return done;
    }),
  );
