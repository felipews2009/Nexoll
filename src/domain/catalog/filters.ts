import { states } from "~/domain/states";
import { areas, categories, levels } from "~/domain/taxonomy";
import { fees, modalities, statuses } from "./labels";

export const sorts = ["prazo", "recentes", "az"] as const;
export type Sort = (typeof sorts)[number];

/** Nome na URL e valores aceitos de cada grupo de filtro. */
export const filterGroups = {
  categoria: categories,
  area: areas,
  nivel: levels,
  uf: states,
  modalidade: modalities,
  status: statuses,
  taxa: fees,
} as const;

export type FilterKey = keyof typeof filterGroups;
export type CatalogSearch = Partial<Record<FilterKey, string>> & {
  q?: string;
  ordem?: Sort;
  pagina?: number;
};

export const pageSize = 12;

/** Atalhos: cada um define o valor de um grupo dos filtros avançados. */
export const quickFilters = [
  { id: "abertas", label: "Inscrições abertas", key: "status", value: "aberto" },
  { id: "gratuitas", label: "Gratuitas", key: "taxa", value: "gratuita" },
  { id: "medio", label: "Ensino médio", key: "nivel", value: "medio_1,medio_2,medio_3" },
  { id: "online", label: "Online", key: "modalidade", value: "online" },
] as const;

export type QuickFilter = (typeof quickFilters)[number];

export function selected<K extends FilterKey>(search: CatalogSearch, key: K) {
  const allowed: readonly string[] = filterGroups[key];
  return (search[key]?.split(",").filter((v) => allowed.includes(v)) ??
    []) as (typeof filterGroups)[K][number][];
}

/** Ativo só quando o grupo tem exatamente o que o atalho promete. */
export function quickActive(search: CatalogSearch, quick: QuickFilter) {
  const current = selected(search, quick.key);
  const wanted: string[] = quick.value.split(",");
  return current.length === wanted.length && current.every((value) => wanted.includes(value));
}

/** Cópia sem o grupo informado e de volta à primeira página. */
function withoutGroup(search: CatalogSearch, key: FilterKey) {
  return Object.fromEntries(
    Object.entries(search).filter(([name]) => name !== key && name !== "pagina"),
  ) as CatalogSearch;
}

export function withoutValues(search: CatalogSearch, key: FilterKey, values: readonly string[]) {
  const next = withoutGroup(search, key);
  const rest = selected(search, key).filter((value) => !values.includes(value));
  if (rest.length) next[key] = rest.join(",");
  return next;
}

/** Liga ou desliga um atalho, sem mexer nos outros grupos. */
export function toggleQuick(search: CatalogSearch, quick: QuickFilter): CatalogSearch {
  const next = withoutGroup(search, quick.key);
  if (!quickActive(search, quick)) next[quick.key] = quick.value;
  return next;
}

/** Descarta o que a URL trouxer de desconhecido. Aceita "a,b" e chaves repetidas. */
export function parseSearch(raw: Record<string, unknown>): CatalogSearch {
  const result: CatalogSearch = {};
  const q = typeof raw["q"] === "string" || typeof raw["q"] === "number" ? String(raw["q"]) : "";
  if (q.trim()) result.q = q.trim().slice(0, 100);
  for (const key of Object.keys(filterGroups) as FilterKey[]) {
    const value = raw[key];
    const list = (Array.isArray(value) ? value : String(value ?? "").split(","))
      .map(String)
      .filter((item) => (filterGroups[key] as readonly string[]).includes(item));
    if (list.length) result[key] = [...new Set(list)].join(",");
  }
  const sort = sorts.find((item) => item === raw["ordem"]);
  if (sort && sort !== "prazo") result.ordem = sort;
  const page = Math.trunc(Number(raw["pagina"]));
  if (page > 1 && page < 10_000) result.pagina = page;
  // "rapido" chega do botão de atalho, inclusive no envio sem JavaScript.
  const quick = quickFilters.find((item) => item.id === raw["rapido"]);
  return quick ? toggleQuick(result, quick) : result;
}

export function formToSearch(form: FormData, quick?: string) {
  const raw: Record<string, unknown> = {
    q: form.get("q"),
    ordem: form.get("ordem"),
    rapido: quick,
  };
  for (const key of Object.keys(filterGroups)) raw[key] = form.getAll(key);
  return parseSearch(raw);
}
