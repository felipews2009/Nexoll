import { createFileRoute, notFound } from "@tanstack/react-router";
import { AdminNav } from "~/components/admin/AdminNav";
import { DecisionForm } from "~/components/community/DecisionForm";
import { ReportCard } from "~/components/community/ReportCard";
import { requireViewer } from "~/lib/requireViewer";
import { pageHead } from "~/lib/seo";
import { getQueue } from "~/server/moderation.functions";
import { getViewer } from "~/server/viewer.functions";

export const Route = createFileRoute("/admin/moderacao")({
  loader: async () => {
    await requireViewer("/admin/moderacao");
    const queue = await getQueue();
    if (!queue) throw notFound();
    const viewer = await getViewer();
    return { ...queue, admin: viewer.status === "logado" && viewer.role === "admin" };
  },
  head: () => pageHead("Moderação", "Fila de moderação da comunidade."),
  component: Moderation,
});

const card = "space-y-3 rounded-2xl border border-border bg-surface p-4";

function Moderation() {
  const { pending, reports, appeals, admin } = Route.useLoaderData();
  return (
    <div className="mx-auto max-w-2xl space-y-8">
      <h1 className="text-3xl font-bold tracking-tight">Moderação</h1>
      <AdminNav admin={admin} />
      <section aria-labelledby="fila" className="space-y-3">
        <h2 id="fila" className="text-2xl font-bold">
          Aguardando análise ({pending.length})
        </h2>
        <ul className="space-y-3">
          {pending.map((item) => (
            <li key={item.id} className={card}>
              <h3 className="font-bold break-words">{item.title}</h3>
              {item.heldReason && <p className="text-sm">Retido por: {item.heldReason}</p>}
              <p className="break-words whitespace-pre-line">{item.body}</p>
              <DecisionForm kind={item.kind} id={item.id} seen={item.seen} />
            </li>
          ))}
        </ul>
      </section>
      <section aria-labelledby="denuncias" className="space-y-3">
        <h2 id="denuncias" className="text-2xl font-bold">
          Denúncias ({reports.length})
        </h2>
        <ul className="space-y-3">
          {reports.map((item) => (
            <ReportCard key={item.id} item={item} />
          ))}
        </ul>
      </section>
      <section aria-labelledby="recursos" className="space-y-3">
        <h2 id="recursos" className="text-2xl font-bold">
          Recursos ({appeals.length})
        </h2>
        <ul className="space-y-3">
          {appeals.map((item) => (
            <li key={item.logId} className={card}>
              <p>Motivo da remoção: {item.reason}</p>
              <p className="font-semibold break-words">Recurso: {item.appeal}</p>
              {item.id && item.seen && (
                <DecisionForm kind={item.kind} id={item.id} seen={item.seen} />
              )}
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
