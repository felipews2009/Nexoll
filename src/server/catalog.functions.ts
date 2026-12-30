import { createServerFn } from "@tanstack/react-start";
import { parseSearch, selected } from "~/domain/catalog/filters";
import type { Detail } from "~/domain/catalog/detail";
import { toItem, type CatalogItem } from "~/domain/catalog/item";
import { loadDetail } from "./catalog";
import { createSupabase, requestOrigin } from "./supabase";

export type CatalogPage = { available: boolean; items: CatalogItem[]; total: number };

export const searchCatalog = createServerFn({ method: "GET" })
  .validator((input: Record<string, unknown>) => input)
  .handler(async ({ data }): Promise<CatalogPage> => {
    const supabase = createSupabase();
    if (!supabase) return { available: false, items: [], total: 0 };
    const search = parseSearch(data);
    const { data: rows, error } = await supabase.rpc("search_catalog", {
      ...(search.q ? { p_query: search.q } : {}),
      p_categories: selected(search, "categoria"),
      p_areas: selected(search, "area"),
      p_levels: selected(search, "nivel"),
      p_states: selected(search, "uf"),
      p_modalities: selected(search, "modalidade"),
      p_statuses: selected(search, "status"),
      p_fees: selected(search, "taxa"),
      p_sort: search.ordem ?? "prazo",
      p_page: search.pagina ?? 1,
    });
    if (error) throw new Error("Não foi possível carregar o catálogo.");
    return {
      available: true,
      items: rows.map((row) => toItem(row.item)),
      total: Number(rows[0]?.total_count ?? 0),
    };
  });

export const getOpportunity = createServerFn({ method: "GET" })
  .validator((slug: string) => slug)
  .handler(async ({ data }): Promise<{ detail: Detail; url: string } | null> => {
    const detail = await loadDetail(data);
    return detail ? { detail, url: `${requestOrigin()}/oportunidades/${detail.slug}` } : null;
  });
