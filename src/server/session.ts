import { accountsUnavailable, unexpectedError } from "~/domain/auth/messages";
import { createSupabase, hasSessionCookie, type Supabase } from "./supabase";

export type Result<T = undefined> = { ok: true; data: T } | { ok: false; message: string };

export const done = { ok: true, data: undefined } as const;
export const fail = (message: string) => ({ ok: false, message }) as const;

/** Executa só para quem tem sessão válida, confirmada no servidor de autenticação. */
export async function withUser<T>(
  run: (supabase: Supabase, user: { id: string; email: string }) => Promise<Result<T>>,
): Promise<Result<T>> {
  const supabase = createSupabase();
  if (!supabase) return fail(accountsUnavailable);
  if (!hasSessionCookie()) return fail("Sua sessão terminou. Entre novamente.");
  try {
    const { data } = await supabase.auth.getUser();
    if (!data.user) return fail("Sua sessão terminou. Entre novamente.");
    return await run(supabase, { id: data.user.id, email: data.user.email ?? "" });
  } catch (error) {
    console.error("Falha em operação da conta", error);
    return fail(unexpectedError);
  }
}
