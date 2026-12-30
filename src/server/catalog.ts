import type { Detail } from "~/domain/catalog/detail";
import { toItem } from "~/domain/catalog/item";
import { createSupabase } from "./supabase";

// O público só tem permissão nestas colunas; "*" é recusado pelo banco.
const editionColumns =
  "edital_url, source_url, verified_at, scope, states, levels, age_min, age_max, school_type, enrolled_by, requirements, fee_amount, exam_start, exam_end, results_date";

const slugPattern = /^[a-z0-9]+(-[a-z0-9]+)*$/;
const loadError = "Não foi possível carregar a oportunidade.";

/** Devolve null para o que não existe ou não está publicado (o RLS garante). */
export async function loadDetail(slug: string): Promise<Detail | null> {
  if (!slugPattern.test(slug) || slug.length > 80) return null;
  const supabase = createSupabase();
  if (!supabase) return null;

  const view = await supabase.from("catalog_view").select("*").eq("slug", slug).maybeSingle();
  if (view.error) throw new Error(loadError);
  const row = view.data;
  if (!row?.id) return null;

  const [base, edition, stages] = await Promise.all([
    supabase.from("opportunities").select("description").eq("id", row.id).maybeSingle(),
    row.edition_id
      ? supabase
          .from("opportunity_editions")
          .select(editionColumns)
          .eq("id", row.edition_id)
          .maybeSingle()
      : null,
    row.edition_id
      ? supabase
          .from("edition_stages")
          .select("*")
          .eq("edition_id", row.edition_id)
          .order("position")
      : null,
  ]);
  if (base.error || edition?.error || stages?.error) throw new Error(loadError);
  const current = edition?.data ?? null;

  return {
    ...toItem(row),
    editionId: row.edition_id,
    description: base.data?.description ?? "",
    officialUrl: row.official_url ?? "",
    year: row.edition_year,
    noticeUrl: current?.edital_url ?? null,
    sourceUrl: current?.source_url ?? null,
    verifiedAt: current?.verified_at ?? null,
    scope: current?.scope ?? null,
    states: current?.states ?? [],
    levels: current?.levels ?? [],
    ageMin: current?.age_min ?? null,
    ageMax: current?.age_max ?? null,
    schoolType: current?.school_type ?? "a_confirmar",
    enrolledBy: current?.enrolled_by ?? "a_confirmar",
    requirements: current?.requirements ?? [],
    feeAmount: current?.fee_amount ?? null,
    examStart: current?.exam_start ?? null,
    examEnd: current?.exam_end ?? null,
    results: current?.results_date ?? null,
    stages: (stages?.data ?? []).map((stage) => ({
      id: stage.id,
      name: stage.name,
      description: stage.description,
      startsOn: stage.starts_on,
      endsOn: stage.ends_on,
    })),
  };
}
