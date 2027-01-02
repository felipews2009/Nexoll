import { createFileRoute } from "@tanstack/react-router";
import { createSupabase, requestOrigin } from "~/server/supabase";

export const Route = createFileRoute("/sitemap.xml")({
  server: {
    handlers: {
      GET: async () => {
        const origin = requestOrigin();
        const supabase = createSupabase();
        const result = supabase
          ? await supabase.from("catalog_view").select("slug").order("slug").limit(1000)
          : null;
        if (result?.error) return new Response("Indisponível", { status: 503 });
        const paths = [
          "/",
          "/explorar",
          "/sobre",
          "/estante/demonstracao",
          ...(result?.data ?? []).map((row) => `/oportunidades/${row.slug}`),
        ];
        const body = paths.map((path) => `<url><loc>${origin}${path}</loc></url>`).join("");
        return new Response(
          `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${body}</urlset>`,
          { headers: { "Content-Type": "application/xml; charset=utf-8" } },
        );
      },
    },
  },
});
