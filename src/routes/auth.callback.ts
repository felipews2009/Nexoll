import { createFileRoute } from "@tanstack/react-router";
import { safeNext } from "~/domain/auth/redirect";
import { createSupabase } from "~/server/supabase";

/** Volta do Google (code) e dos links de e-mail (code ou token_hash). */
export const Route = createFileRoute("/auth/callback")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const url = new URL(request.url);
        const next = safeNext(url.searchParams.get("next"));
        const code = url.searchParams.get("code");
        const tokenHash = url.searchParams.get("token_hash");
        const type = url.searchParams.get("type");
        const supabase = createSupabase();

        let ok = false;
        if (supabase && code) {
          ok = !(await supabase.auth.exchangeCodeForSession(code)).error;
        } else if (supabase && tokenHash && (type === "signup" || type === "email")) {
          ok = !(await supabase.auth.verifyOtp({ type: "email", token_hash: tokenHash })).error;
        } else if (supabase && tokenHash && type === "recovery") {
          ok = !(await supabase.auth.verifyOtp({ type, token_hash: tokenHash })).error;
        }

        return new Response(null, {
          status: 302,
          headers: {
            Location: ok ? next : "/auth?erro=link",
            "Cache-Control": "private, no-store",
            "Referrer-Policy": "no-referrer",
          },
        });
      },
    },
  },
});
