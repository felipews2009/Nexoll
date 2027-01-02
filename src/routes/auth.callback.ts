import { createFileRoute } from "@tanstack/react-router";
import { safeNext } from "~/domain/auth/redirect";
import { takeDestination } from "~/server/destination";
import { createSupabase } from "~/server/supabase";

/** Volta do Google (code) e dos links de e-mail (code ou token_hash). */
export const Route = createFileRoute("/auth/callback")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const url = new URL(request.url);
        const asked = safeNext(url.searchParams.get("next"));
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

        const recovering = asked === "/reset-password";
        let location = asked;
        if (!recovering) {
          const remembered = takeDestination();
          if (asked === "/conta" && remembered) location = remembered;
        }
        if (!ok) {
          // O destino segue junto para o login, e não se perde se o link falhar.
          const keep = recovering || location === "/conta" ? "" : location;
          location = keep ? `/auth?erro=link&next=${encodeURIComponent(keep)}` : "/auth?erro=link";
        } else if (supabase && !recovering && location !== "/conta") {
          // Conta nova do Google: sem a faixa de idade o banco não deixa salvar nada.
          const { data: profile } = await supabase.rpc("my_profile");
          if (profile && !profile.age_range) {
            location = `/conta?next=${encodeURIComponent(location)}`;
          }
        }

        return new Response(null, {
          status: 302,
          headers: {
            Location: location,
            "Cache-Control": "private, no-store",
            "Referrer-Policy": "no-referrer",
          },
        });
      },
    },
  },
});
