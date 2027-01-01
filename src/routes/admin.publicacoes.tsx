import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { AdminNav } from "~/components/admin/AdminNav";
import { DecisionForm } from "~/components/community/DecisionForm";
import { buttonStyles } from "~/components/ui/buttonStyles";
import { contentStatusLabels } from "~/domain/community/community";
import { requireViewer } from "~/lib/requireViewer";
import { pageHead } from "~/lib/seo";
import { getContent } from "~/server/manage.functions";

type Search = { tipo?: "comment"; pagina?: number };

export const Route = createFileRoute("/admin/publicacoes")({
  validateSearch: (input: Record<string, unknown>): Search => {
    const page = Number(input["pagina"]);
    return {
      ...(input["tipo"] === "comment" ? { tipo: "comment" as const } : {}),
      ...(Number.isInteger(page) && page > 1 ? { pagina: page } : {}),
    };
  },
  loaderDeps: ({ search }) => search,
  loader: async ({ deps }) => {
    await requireViewer("/admin/publicacoes");
    const content = await getContent({
      data: { tipo: deps.tipo ?? "post", pagina: deps.pagina ?? 1 },
    });
    if (!content) throw notFound();
    return content;
  },
  head: () => pageHead("Publicações", "Tudo o que foi enviado à comunidade."),
  component: Content,
});

function Content() {
  const { admin, items, hasNext } = Route.useLoaderData();
  const search = Route.useSearch();
  const page = search.pagina ?? 1;
  const base: Search = search.tipo ? { tipo: search.tipo } : {};
  return (
    <div className="mx-auto max-w-2xl space-y-5">
      <h1 className="text-3xl font-bold tracking-tight">Publicações</h1>
      <AdminNav admin={admin} />
      <div className="flex flex-wrap gap-2">
        <Link
          to="/admin/publicacoes"
          search={{}}
          className={search.tipo ? buttonStyles.outline : buttonStyles.primary}
        >
          Publicações
        </Link>
        <Link
          to="/admin/publicacoes"
          search={{ tipo: "comment" }}
          className={search.tipo ? buttonStyles.primary : buttonStyles.outline}
        >
          Comentários
        </Link>
      </div>
      {items.length === 0 && <p>Nada por aqui ainda.</p>}
      <ul className="space-y-3">
        {items.map((item) => (
          <li key={item.id} className="space-y-2 rounded-2xl border border-border bg-surface p-4">
            <p className="text-sm font-semibold">
              {contentStatusLabels[item.status]}
              {item.heldReason && ` · retido por: ${item.heldReason}`}
            </p>
            <h2 className="font-bold break-words">{item.title}</h2>
            <p className="break-words whitespace-pre-line">{item.body}</p>
            <DecisionForm kind={item.kind} id={item.id} seen={item.seen} />
          </li>
        ))}
      </ul>
      {(page > 1 || hasNext) && (
        <nav aria-label="Páginas" className="flex justify-between gap-3">
          {page > 1 ? (
            <Link
              to="/admin/publicacoes"
              search={{ ...base, pagina: page - 1 }}
              className={buttonStyles.outline}
            >
              Anterior
            </Link>
          ) : (
            <span />
          )}
          {hasNext && (
            <Link
              to="/admin/publicacoes"
              search={{ ...base, pagina: page + 1 }}
              className={buttonStyles.outline}
            >
              Próxima
            </Link>
          )}
        </nav>
      )}
    </div>
  );
}
