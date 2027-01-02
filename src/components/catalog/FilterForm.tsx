import { useNavigate } from "@tanstack/react-router";
import { Check, Search, SlidersHorizontal } from "lucide-react";
import { useId, type FormEvent } from "react";
import { buttonStyles } from "~/components/ui/buttonStyles";
import { fieldStyle } from "~/components/ui/fieldStyles";
import {
  formToSearch,
  quickActive,
  quickFilters,
  selected,
  type CatalogSearch,
} from "~/domain/catalog/filters";
import {
  feeLabels,
  fees,
  levelLabels,
  modalities,
  modalityLabels,
  statusLabels,
  statuses,
} from "~/domain/catalog/labels";
import { states } from "~/domain/states";
import { areas, categories, levels } from "~/domain/taxonomy";
import { FilterGroup } from "./FilterGroup";

const groups = [
  { key: "status", legend: "Situação", options: statuses, labels: statusLabels },
  { key: "categoria", legend: "Categoria", options: categories },
  { key: "area", legend: "Área", options: areas },
  { key: "nivel", legend: "Escolaridade", options: levels, labels: levelLabels },
  { key: "uf", legend: "Estado", options: states },
  { key: "modalidade", legend: "Modalidade", options: modalities, labels: modalityLabels },
  { key: "taxa", legend: "Taxa", options: fees, labels: feeLabels },
] as const;

export function FilterForm({ search }: { search: CatalogSearch }) {
  const id = useId();
  const navigate = useNavigate();
  const count = groups.reduce((total, { key }) => total + selected(search, key).length, 0);

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const button = (event.nativeEvent as SubmitEvent).submitter as HTMLButtonElement | null;
    const quick = button?.name === "rapido" ? button.value : undefined;
    const next = formToSearch(new FormData(event.currentTarget), quick);
    void navigate({ to: "/explorar", search: next });
  }

  return (
    // Sem JavaScript, o envio nativo por GET também filtra.
    <form method="get" action="/explorar" role="search" onSubmit={submit} className="space-y-3">
      <div>
        <label htmlFor={`${id}-q`} className="mb-1 block font-medium">
          Buscar
        </label>
        <div className="flex gap-2">
          <input
            id={`${id}-q`}
            type="search"
            name="q"
            maxLength={100}
            defaultValue={search.q ?? ""}
            placeholder="Nome, sigla ou organizador"
            className={`${fieldStyle} min-w-0`}
          />
          {/* Primeiro botão de envio: é o usado pela tecla Enter. */}
          <button type="submit" className={`${buttonStyles.primary} shrink-0`}>
            <Search aria-hidden="true" className="size-5" />
            <span className="sr-only sm:not-sr-only">Pesquisar</span>
          </button>
        </div>
      </div>
      <fieldset className="flex flex-wrap gap-2">
        <legend className="sr-only">Filtros rápidos</legend>
        {quickFilters.map((quick) => {
          const active = quickActive(search, quick);
          return (
            <button
              key={quick.id}
              type="submit"
              name="rapido"
              value={quick.id}
              aria-pressed={active}
              className={`inline-flex min-h-11 items-center gap-2 rounded-full border px-4 text-sm font-semibold ${
                active
                  ? "border-primary bg-primary text-on-primary"
                  : "border-border bg-surface hover:bg-surface-muted"
              }`}
            >
              {active && <Check aria-hidden="true" className="size-4" />}
              {quick.label}
            </button>
          );
        })}
      </fieldset>
      <details className="rounded-2xl border border-border">
        <summary className="flex min-h-11 cursor-pointer items-center gap-2 px-4 font-semibold">
          <SlidersHorizontal aria-hidden="true" className="size-5" />
          Filtros avançados
          {count > 0 && <span className="text-accent-text">({count})</span>}
        </summary>
        <div className="space-y-3 p-3 pt-1">
          <div className="grid items-start gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {groups.map(({ key, ...group }) => (
              <FilterGroup key={key} name={key} checked={selected(search, key)} {...group} />
            ))}
            <div>
              <label htmlFor={`${id}-ordem`} className="sr-only">
                Ordenar por
              </label>
              <select
                id={`${id}-ordem`}
                name="ordem"
                defaultValue={search.ordem ?? "prazo"}
                className={fieldStyle}
              >
                <option value="prazo">Ordem: prazo mais próximo</option>
                <option value="recentes">Ordem: mais recentes</option>
                <option value="az">Ordem: nome (A a Z)</option>
              </select>
            </div>
          </div>
          <button type="submit" className={`${buttonStyles.accent} w-full sm:w-auto`}>
            Aplicar filtros
          </button>
        </div>
      </details>
    </form>
  );
}
