import { createFileRoute, Link } from "@tanstack/react-router";
import { ActiveFilters } from "~/components/catalog/ActiveFilters";
import { FilterForm } from "~/components/catalog/FilterForm";
import { OpportunityCard } from "~/components/catalog/OpportunityCard";
import { Pagination } from "~/components/catalog/Pagination";
import { pageSize, parseSearch } from "~/domain/catalog/filters";
import { pageHead } from "~/lib/seo";
import { searchCatalog } from "~/server/catalog.functions";

export const Route = createFileRoute("/explorar")({
  validateSearch: parseSearch,
  loaderDeps: ({ search }) => search,
  loader: ({ deps }) => searchCatalog({ data: deps }),
  head: () =>
    pageHead(
      "Explorar oportunidades",
      "Busque olimpíadas, vestibulares, bolsas e programas por área, escolaridade e estado.",
    ),
  component: Explorar,
});

function Explorar() {
  const search = Route.useSearch();
  const { available, items, total } = Route.useLoaderData();
  const filtering = Object.keys(search).length > 0;

  return (
    <>
      <h1 className="text-3xl font-bold tracking-tight">Explorar oportunidades</h1>
      <p className="mt-1">
        Sentiu falta de alguma?{" "}
        <Link to="/sugerir" className="inline-flex min-h-11 items-center underline">
          Sugira uma oportunidade
        </Link>
      </p>
      <div className="mt-4">
        <FilterForm key={JSON.stringify(search)} search={search} />
        <ActiveFilters search={search} />
        <section aria-labelledby="resultados" className="mt-6 min-w-0">
          <div role="status">
            <h2 id="resultados" className="font-semibold">
              {total === 1 ? "1 oportunidade" : `${total} oportunidades`}
            </h2>
          </div>
          {!available && <p className="mt-2">O catálogo ainda não está disponível neste site.</p>}
          {available && items.length === 0 && (
            <p className="mt-2">
              {filtering ? (
                <>
                  Nada encontrado com esses filtros.{" "}
                  <Link to="/explorar" search={{}} className="font-semibold underline">
                    Ver tudo
                  </Link>
                </>
              ) : (
                "Nenhuma oportunidade publicada ainda."
              )}
            </p>
          )}
          <ul className="mt-3 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {items.map((item) => (
              <li key={item.id}>
                <OpportunityCard item={item} />
              </li>
            ))}
          </ul>
          <Pagination search={search} pages={Math.ceil(total / pageSize)} />
        </section>
      </div>
    </>
  );
}
