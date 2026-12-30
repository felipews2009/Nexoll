import { Link, useNavigate } from "@tanstack/react-router";
import { useId, type FormEvent } from "react";
import { buttonStyles } from "~/components/ui/buttonStyles";
import { fieldStyle } from "~/components/ui/fieldStyles";
import { formToSearch, selected, type CatalogSearch } from "~/domain/catalog/filters";
import { feeLabels, levelLabels, modalityLabels, statusLabels } from "~/domain/catalog/labels";
import { states } from "~/domain/states";
import { areas, categories, levels } from "~/domain/taxonomy";
import { fees, modalities, statuses } from "~/domain/catalog/labels";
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

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const next = formToSearch(new FormData(event.currentTarget));
    void navigate({ to: "/explorar", search: next });
  }

  return (
    // Sem JavaScript, o envio nativo por GET também filtra.
    <form method="get" action="/explorar" role="search" onSubmit={submit} className="space-y-3">
      <div>
        <label htmlFor={`${id}-q`} className="mb-1 block font-medium">
          Buscar
        </label>
        <input
          id={`${id}-q`}
          type="search"
          name="q"
          maxLength={100}
          defaultValue={search.q ?? ""}
          placeholder="Nome, sigla ou organizador"
          className={fieldStyle}
        />
      </div>
      {groups.map(({ key, ...group }) => (
        <FilterGroup key={key} name={key} checked={selected(search, key)} {...group} />
      ))}
      <div>
        <label htmlFor={`${id}-ordem`} className="mb-1 block font-medium">
          Ordenar por
        </label>
        <select
          id={`${id}-ordem`}
          name="ordem"
          defaultValue={search.ordem ?? "prazo"}
          className={fieldStyle}
        >
          <option value="prazo">Prazo mais próximo</option>
          <option value="recentes">Mais recentes</option>
          <option value="az">Nome (A a Z)</option>
        </select>
      </div>
      <button type="submit" className={`${buttonStyles.accent} w-full`}>
        Aplicar
      </button>
      <Link to="/explorar" search={{}} className={`${buttonStyles.outline} w-full`}>
        Limpar filtros
      </Link>
    </form>
  );
}
