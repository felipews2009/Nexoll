import { createFileRoute } from "@tanstack/react-router";
import { buildCalendar } from "~/domain/catalog/calendar";
import { calendarEvents } from "~/domain/catalog/detail";
import { loadDetail } from "~/server/catalog";
import { requestOrigin } from "~/server/supabase";

export const Route = createFileRoute("/calendario/$slug")({
  server: {
    handlers: {
      GET: async ({ params }) => {
        const detail = await loadDetail(params.slug);
        const events = detail && detail.status !== "encerrado" ? calendarEvents(detail) : [];
        if (!detail || !events.length) {
          return new Response("Não há datas confirmadas para esta oportunidade.", { status: 404 });
        }
        const url = `${requestOrigin()}/oportunidades/${detail.slug}`;
        return new Response(buildCalendar(events, url), {
          headers: {
            "Content-Type": "text/calendar; charset=utf-8",
            "Content-Disposition": `attachment; filename="${detail.slug}.ics"`,
          },
        });
      },
    },
  },
});
