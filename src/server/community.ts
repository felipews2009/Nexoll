import type { z } from "zod";
import { unexpectedError } from "~/domain/auth/messages";
import { fail, withUser, type Result } from "./session";
import type { Supabase } from "./supabase";

/** Valida a entrada e roda a ação só com sessão válida. */
export function userAction<S extends z.ZodType, T = undefined>(
  schema: S,
  data: unknown,
  run: (supabase: Supabase, userId: string, input: z.output<S>) => Promise<Result<T>>,
): Promise<Result<T>> {
  const parsed = schema.safeParse(data);
  if (!parsed.success) {
    return Promise.resolve(fail(parsed.error.issues[0]?.message ?? unexpectedError));
  }
  return withUser((supabase, user) => run(supabase, user.id, parsed.data));
}

/** Traduz as recusas do banco sem expor detalhes internos. */
export function writeError(error: { code?: string; message: string }) {
  if (error.message.includes("limite_de_envio")) {
    return fail("Você atingiu o limite de envios. Tente de novo mais tarde.");
  }
  if (error.code === "42501") return fail("Sua conta não tem permissão para fazer isso.");
  return fail(unexpectedError);
}

export async function isStaff(supabase: Supabase, userId: string) {
  const { data } = await supabase.from("user_roles").select("role").eq("user_id", userId);
  return (data ?? []).some((row) => row.role === "admin" || row.role === "moderator");
}
