import { createServerFn } from "@tanstack/react-start";
import { underMinimumAgeMessage } from "~/domain/auth/age";
import { accountsUnavailable, authErrorMessage } from "~/domain/auth/messages";
import { safeNext } from "~/domain/auth/redirect";
import { emailSchema, passwordSchema, signInSchema, signUpSchema } from "~/domain/auth/schemas";
import { rememberDestination } from "./destination";
import { done, fail, withUser, type Result } from "./session";
import { createSupabase, requestOrigin } from "./supabase";

const callbackUrl = (next: string) =>
  `${requestOrigin()}/auth/callback?next=${encodeURIComponent(next)}`;

const invalid = (message: string | undefined) => fail(message ?? "Confira os dados informados.");

export const signUp = createServerFn({ method: "POST" })
  .validator((input: unknown) => input)
  .handler(async ({ data }): Promise<Result<{ signedIn: boolean; next: string }>> => {
    const parsed = signUpSchema.safeParse(data);
    if (!parsed.success) return invalid(parsed.error.issues[0]?.message);
    const { email, password, ageRange } = parsed.data;
    const next = safeNext(parsed.data.next);
    if (ageRange === "ate_12") return fail(underMinimumAgeMessage);
    const supabase = createSupabase();
    if (!supabase) return fail(accountsUnavailable);
    const { data: created, error } = await supabase.auth.signUp({
      email,
      password,
      options: { data: { age_range: ageRange }, emailRedirectTo: callbackUrl("/conta") },
    });
    // Não revela se o e-mail já tem conta.
    if (error && error.code !== "user_already_exists") return fail(authErrorMessage(error.code));
    rememberDestination(next);
    return { ok: true, data: { signedIn: Boolean(created.session), next } };
  });

export const signIn = createServerFn({ method: "POST" })
  .validator((input: unknown) => input)
  .handler(async ({ data }): Promise<Result<{ next: string }>> => {
    const parsed = signInSchema.safeParse(data);
    if (!parsed.success) return invalid(parsed.error.issues[0]?.message);
    const supabase = createSupabase();
    if (!supabase) return fail(accountsUnavailable);
    const { email, password, next } = parsed.data;
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) return fail(authErrorMessage(error.code));
    return { ok: true, data: { next: safeNext(next) } };
  });

export const startGoogle = createServerFn({ method: "POST" })
  .validator((input: unknown) => input)
  .handler(async ({ data }): Promise<Result<{ url: string }>> => {
    const supabase = createSupabase();
    if (!supabase) return fail(accountsUnavailable);
    const next = safeNext(typeof data === "string" ? data : undefined);
    const { data: oauth, error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo: callbackUrl(next), skipBrowserRedirect: true },
    });
    if (error || !oauth.url) return fail(authErrorMessage(error?.code));
    return { ok: true, data: { url: oauth.url } };
  });

export const requestPasswordReset = createServerFn({ method: "POST" })
  .validator((input: unknown) => input)
  .handler(async ({ data }): Promise<Result> => {
    const parsed = emailSchema.safeParse(data);
    if (!parsed.success) return invalid(parsed.error.issues[0]?.message);
    const supabase = createSupabase();
    if (!supabase) return fail(accountsUnavailable);
    const { error } = await supabase.auth.resetPasswordForEmail(parsed.data.email, {
      redirectTo: callbackUrl("/reset-password"),
    });
    if (error?.code?.startsWith("over_")) return fail(authErrorMessage(error.code));
    // Demais erros não são mostrados, para não revelar quais e-mails existem.
    if (error) console.error("Falha ao pedir redefinição de senha", error.code);
    return done;
  });

export const updatePassword = createServerFn({ method: "POST" })
  .validator((input: unknown) => input)
  .handler(async ({ data }): Promise<Result> => {
    const parsed = passwordSchema.safeParse(data);
    if (!parsed.success) return invalid(parsed.error.issues[0]?.message);
    return withUser(async (supabase) => {
      const { error } = await supabase.auth.updateUser({ password: parsed.data.password });
      if (error) return fail(authErrorMessage(error.code));
      // Quem tinha a senha antiga perde as outras sessões.
      await supabase.auth.signOut({ scope: "others" });
      return done;
    });
  });

export const signOut = createServerFn({ method: "POST" }).handler(async (): Promise<Result> => {
  const supabase = createSupabase();
  if (supabase) await supabase.auth.signOut({ scope: "local" });
  return done;
});
