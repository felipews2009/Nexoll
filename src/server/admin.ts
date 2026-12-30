import { unexpectedError } from "~/domain/auth/messages";
import { fail, withUser, type Result } from "./session";
import type { Supabase } from "./supabase";

/** Só admin. O banco repete a regra (RLS); isto serve para responder com clareza. */
export function adminOnly<T>(
  run: (supabase: Supabase, userId: string) => Promise<Result<T>>,
): Promise<Result<T>> {
  return withUser<T>(async (supabase, { id }) => {
    const { data, error } = await supabase.from("user_roles").select("role").eq("user_id", id);
    if (error) return fail(unexpectedError);
    if (!data.some((row) => row.role === "admin")) return fail("Só administradores.");
    return run(supabase, id);
  });
}
