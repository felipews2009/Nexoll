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

export function selected<K extends FilterKey>(search: CatalogSearch, key: K) {
  const allowed: readonly string[] = filterGroups[key];
  return (search[key]?.split(",").filter((v) => allowed.includes(v)) ??
    []) as (typeof filterGroups)[K][number][];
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
  return result;
}

export function formToSearch(form: FormData) {
  const raw: Record<string, unknown> = { q: form.get("q"), ordem: form.get("ordem") };
  for (const key of Object.keys(filterGroups)) raw[key] = form.getAll(key);
  return parseSearch(raw);
}
