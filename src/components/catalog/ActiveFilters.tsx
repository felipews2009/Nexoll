import { Link } from "@tanstack/react-router";
import { X } from "lucide-react";
import {
  filterGroups,
  quickActive,
  quickFilters,
  selected,
  withoutValues,
  type CatalogSearch,
  type FilterKey,
} from "~/domain/catalog/filters";
import { feeLabels, levelLabels, modalityLabels, statusLabels } from "~/domain/catalog/labels";

const labels: Partial<Record<FilterKey, Record<string, string>>> = {
  status: statusLabels,
  nivel: levelLabels,
  modalidade: modalityLabels,
  taxa: feeLabels,
};
// Nestes grupos o valor sozinho não diz do que se trata.
const prefixes: Partial<Record<FilterKey, string>> = {
  modalidade: "Modalidade: ",
  taxa: "Taxa: ",
  uf: "Estado: ",
};

function tags(search: CatalogSearch) {
  const list: { text: string; next: CatalogSearch }[] = [];
  if (search.q) {
    const next = { ...search };
    delete next.q;
    delete next.pagina;
    list.push({ text: `Busca: ${search.q}`, next });
  }
  for (const key of Object.keys(filterGroups) as FilterKey[]) {
    const quick = quickFilters.find((item) => item.key === key && quickActive(search, item));
    if (quick) {
      list.push({ text: quick.label, next: withoutValues(search, key, selected(search, key)) });
      continue;
    }
    for (const value of selected(search, key)) {
      const text = `${prefixes[key] ?? ""}${labels[key]?.[value] ?? value}`;
      list.push({ text, next: withoutValues(search, key, [value]) });
    }
  }
  return list;
}

const chip =
  "inline-flex min-h-11 items-center gap-2 rounded-full bg-surface-muted px-4 text-sm font-medium";

export function ActiveFilters({ search }: { search: CatalogSearch }) {
  const list = tags(search);
  if (list.length === 0) return null;
  return (
    <section aria-label="Filtros ativos" className="mt-4">
      <ul className="flex flex-wrap items-center gap-2">
        {list.map((tag) => (
          <li key={tag.text}>
            <Link
              to="/explorar"
              search={tag.next}
              aria-label={`${tag.text}, remover filtro`}
              className={chip}
            >
              {tag.text}
              <X aria-hidden="true" className="size-4" />
            </Link>
          </li>
        ))}
        <li>
          <Link
            to="/explorar"
            search={{}}
            className="inline-flex min-h-11 items-center px-2 text-sm font-semibold underline"
          >
            Limpar tudo
          </Link>
        </li>
      </ul>
    </section>
  );
}
