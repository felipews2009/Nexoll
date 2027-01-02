import { Link, useNavigate } from "@tanstack/react-router";
import { fieldStyle } from "~/components/ui/fieldStyles";
import { progressLabels, shelfStatuses, type ShelfStatus } from "~/domain/shelf/shelf";
import type { Collection, ShelfEntry } from "~/server/shelf.functions";

export type ShelfSearch = {
  status?: ShelfStatus;
  colecao?: string;
  aba?: "calendario";
  mes?: string;
};

type Props = { search: ShelfSearch; collections: Collection[]; entries: ShelfEntry[] };

export function ShelfFilters({ search, collections, entries }: Props) {
  const navigate = useNavigate();

  function apply(next: { status?: string; colecao?: string }) {
    const status = shelfStatuses.find((item) => item === next.status);
    void navigate({
      to: "/estante",
      search: {
        ...(status ? { status } : {}),
        ...(next.colecao ? { colecao: next.colecao } : {}),
      },
      resetScroll: false,
    });
  }

  return (
    <div role="group" aria-label="Filtros da estante" className="grid gap-3 sm:grid-cols-2">
      <label className="text-sm font-semibold">
        Status
        <select
          className={`${fieldStyle} mt-1`}
          value={search.status ?? ""}
          onChange={(event) => apply({ ...search, status: event.target.value })}
        >
          <option value="">Todos ({entries.length})</option>
          {shelfStatuses.map((status) => (
            <option key={status} value={status}>
              {progressLabels[status]} ({entries.filter((e) => e.progress === status).length})
            </option>
          ))}
        </select>
      </label>
      <label className="text-sm font-semibold">
        Coleção
        <select
          className={`${fieldStyle} mt-1`}
          value={search.colecao ?? ""}
          onChange={(event) => apply({ ...search, colecao: event.target.value })}
        >
          <option value="">Todas</option>
          {collections.map((collection) => (
            <option key={collection.id} value={collection.id}>
              {collection.name}
            </option>
          ))}
        </select>
      </label>
      {(search.status || search.colecao) && (
        <Link
          to="/estante"
          search={{}}
          className="inline-flex min-h-11 items-center justify-self-start font-semibold underline"
        >
          Limpar filtros
        </Link>
      )}
    </div>
  );
}
