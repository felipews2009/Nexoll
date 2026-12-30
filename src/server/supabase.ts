import { createServerClient } from "@supabase/ssr";
import { getCookies, getRequest, setCookie, setResponseHeader } from "@tanstack/react-start/server";
import type { Database } from "~/lib/database.types";

/**
 * Todo o acesso a contas passa pelo servidor. A sessão fica em cookies httpOnly,
 * e só a chave publicável é usada: quem protege os dados é o RLS.
 */
export function isConfigured() {
  return Boolean(
    import.meta.env.VITE_SUPABASE_URL && import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY,
  );
}

export function hasSessionCookie() {
  return Object.keys(getCookies()).some(
    (name) => name.startsWith("sb-") && name.includes("-auth-token"),
  );
}

export function requestOrigin() {
  return new URL(getRequest().url).origin;
}

/** Um cliente por requisição; devolve null se o projeto não foi configurado. */
export function createSupabase() {
  const url = import.meta.env.VITE_SUPABASE_URL;
  const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) return null;
  const secure = requestOrigin().startsWith("https:");
  return createServerClient<Database>(url, key, {
    cookies: {
      getAll: () => Object.entries(getCookies()).map(([name, value]) => ({ name, value })),
      setAll: (cookies) => {
        // Resposta que grava sessão nunca pode ficar em cache compartilhado.
        setResponseHeader("Cache-Control", "private, no-store");
        for (const { name, value, options } of cookies) {
          const { maxAge } = options;
          setCookie(name, value, {
            path: "/",
            httpOnly: true,
            sameSite: "lax",
            secure,
            ...(maxAge === undefined ? {} : { maxAge }),
          });
        }
      },
    },
  });
}

export type Supabase = NonNullable<ReturnType<typeof createSupabase>>;
