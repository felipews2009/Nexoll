import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { AdminNav } from "~/components/admin/AdminNav";
import { SuggestionCard } from "~/components/admin/SuggestionCard";
import { buttonStyles } from "~/components/ui/buttonStyles";
import { TextField } from "~/components/ui/TextField";
import { requireAdmin } from "~/lib/requireAdmin";
import { pageHead } from "~/lib/seo";

export const Route = createFileRoute("/admin/")({
  loader: () => requireAdmin("/admin"),
  head: () => pageHead("Administração", "Gestão do catálogo."),
  component: Admin,
});

function Admin() {
  const { items, suggestions } = Route.useLoaderData();
  const [query, setQuery] = useState("");
  const term = query.trim().toLocaleLowerCase("pt-BR");
  const shown = items.filter((item) => item.title.toLocaleLowerCase("pt-BR").includes(term));
  const alerts = items.filter((item) => item.published && item.alert).length;
  return (
    <div className="mx-auto max-w-3xl space-y-8">
      <h1 className="text-3xl font-bold tracking-tight">Administração</h1>
      <AdminNav />
      <div className="flex flex-wrap gap-3">
        <Link to="/admin/nova" className={buttonStyles.accent}>
          Nova oportunidade
        </Link>
        <Link to="/admin/importar" className={buttonStyles.outline}>
          Importar arquivo
        </Link>
      </div>
      <section aria-labelledby="sugestoes" className="space-y-3">
        <h2 id="sugestoes" className="text-2xl font-bold">
          Sugestões ({suggestions.length})
        </h2>
        <ul className="space-y-3">
          {suggestions.map((item) => (
            <SuggestionCard key={item.id} item={item} />
          ))}
        </ul>
      </section>
      <section aria-labelledby="catalogo">
        <h2 id="catalogo" className="text-2xl font-bold">
          Catálogo ({items.length})
        </h2>
        <p>{alerts} publicadas precisam de revisão.</p>
        <div className="mt-3">
          <TextField
            label="Buscar no catálogo"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />
        </div>
        <ul className="mt-3 divide-y divide-border">
          {shown.map((item) => (
            <li key={item.slug} className="flex flex-wrap items-center gap-x-3">
              <Link
                to="/admin/editar/$slug"
                params={{ slug: item.slug }}
                className="inline-flex min-h-11 items-center underline"
              >
                {item.title}
              </Link>
              {!item.published && <span className="text-sm">Rascunho</span>}
              {item.alert && <span className="text-sm text-accent-text">{item.alert}</span>}
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
