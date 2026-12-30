import { createServerFn } from "@tanstack/react-start";
import { issueText, recordSchema, slugify } from "~/domain/admin/record";
import { parseImport } from "~/domain/admin/parse";
import { unexpectedError } from "~/domain/auth/messages";
import { adminOnly } from "./admin";
import { done, fail, type Result } from "./session";

export type AdminItem = {
  slug: string;
  title: string;
  published: boolean;
  alert: "" | "Prazo vencido" | "Sem verificação há mais de 90 dias" | "Sem edição";
};
export type Suggestion = {
  id: string;
  title: string;
  url: string;
  category: string;
  description: string;
  deadline: string | null;
};
export type Dashboard = { items: AdminItem[]; suggestions: Suggestion[] };

const today = () =>
  new Intl.DateTimeFormat("en-CA", { timeZone: "America/Sao_Paulo" }).format(new Date());

export const getDashboard = createServerFn({ method: "GET" }).handler(
  async (): Promise<Dashboard | null> => {
    const result = await adminOnly<Dashboard>(async (supabase) => {
      const [opportunities, editions, suggestions] = await Promise.all([
        supabase.from("opportunities").select("id, slug, title, published").order("title"),
        supabase
          .from("opportunity_editions")
          .select(
            "opportunity_id, year, registration_deadline, continuous_enrollment, verified_at",
          ),
        supabase
          .from("suggestions")
          .select("id, title, official_url, category, description, deadline")
          .eq("status", "pendente")
          .order("created_at"),
      ]);
      if (opportunities.error || editions.error || suggestions.error) return fail(unexpectedError);
      const now = today();
      const limit = new Date(Date.parse(now) - 90 * 86_400_000).toISOString().slice(0, 10);
      return {
        ok: true,
        data: {
          items: opportunities.data.map((item) => {
            const latest = editions.data
              .filter((edition) => edition.opportunity_id === item.id)
              .sort((a, b) => b.year - a.year)[0];
            let alert: AdminItem["alert"] = "";
            if (!latest) alert = "Sem edição";
            else if (
              !latest.continuous_enrollment &&
              latest.registration_deadline &&
              latest.registration_deadline < now
            ) {
              alert = "Prazo vencido";
            } else if (!latest.verified_at || latest.verified_at < limit) {
              alert = "Sem verificação há mais de 90 dias";
            }
            return { slug: item.slug, title: item.title, published: item.published, alert };
          }),
          suggestions: suggestions.data.map((row) => ({
            id: row.id,
            title: row.title,
            url: row.official_url,
            category: row.category,
            description: row.description,
            deadline: row.deadline,
          })),
        },
      };
    });
    return result.ok ? result.data : null;
  },
);

/** Campos planos para preencher o formulário de edição. */
export const getRecord = createServerFn({ method: "GET" })
  .validator((slug: string) => slug)
  .handler(async ({ data }): Promise<Record<string, string> | null> => {
    const result = await adminOnly<Record<string, string> | null>(async (supabase) => {
      const found = await supabase
        .from("opportunities")
        .select(
          "id, slug, title, acronym, organizer, category, summary, description, official_url, tags, published",
        )
        .eq("slug", data)
        .maybeSingle();
      if (found.error) return fail(unexpectedError);
      const row = found.data;
      if (!row) return { ok: true, data: null };
      const [areas, editions] = await Promise.all([
        supabase.from("opportunity_areas").select("area").eq("opportunity_id", row.id),
        supabase
          .from("opportunity_editions")
          .select(
            "year, source_url, edital_url, modality, scope, states, levels, age_min, age_max, school_type, enrolled_by, requirements, fee_type, fee_amount, registration_opens_at, registration_deadline, exam_start, exam_end, results_date, continuous_enrollment, verified_at",
          )
          .eq("opportunity_id", row.id)
          .order("year", { ascending: false })
          .limit(1),
      ]);
      if (areas.error || editions.error) return fail(unexpectedError);
      const e = editions.data[0];
      const text = (value: string | number | null | undefined) => String(value ?? "");
      return {
        ok: true,
        data: {
          slug: row.slug,
          title: row.title,
          acronym: row.acronym,
          organizer: row.organizer,
          category: row.category,
          summary: row.summary,
          description: row.description,
          officialUrl: row.official_url,
          tags: row.tags.join("; "),
          published: row.published ? "on" : "",
          areas: areas.data.map((a) => a.area).join(";"),
          year: text(e?.year),
          sourceUrl: text(e?.source_url),
          editalUrl: text(e?.edital_url),
          modality: text(e?.modality),
          scope: text(e?.scope),
          states: (e?.states ?? []).join(";"),
          levels: (e?.levels ?? []).join(";"),
          ageMin: text(e?.age_min),
          ageMax: text(e?.age_max),
          schoolType: text(e?.school_type),
          enrolledBy: text(e?.enrolled_by),
          requirements: (e?.requirements ?? []).join("\n"),
          feeType: text(e?.fee_type),
          feeAmount: text(e?.fee_amount),
          opens: text(e?.registration_opens_at),
          deadline: text(e?.registration_deadline),
          examStart: text(e?.exam_start),
          examEnd: text(e?.exam_end),
          results: text(e?.results_date),
          continuous: e?.continuous_enrollment ? "on" : "",
          verifiedAt: text(e?.verified_at),
        },
      };
    });
    return result.ok ? result.data : null;
  });

export const saveRecord = createServerFn({ method: "POST" })
  .validator((input: Record<string, unknown>) => input)
  .handler(async ({ data }): Promise<Result<{ slug: string }>> => {
    const parsed = recordSchema.safeParse(data);
    if (!parsed.success) return fail(issueText(parsed.error));
    return adminOnly(async (supabase) => {
      const { error } = await supabase.rpc("admin_upsert_opportunity", { p: parsed.data });
      return error ? fail(unexpectedError) : { ok: true, data: { slug: parsed.data.slug } };
    });
  });

export type ImportRow = {
  line: number;
  slug: string;
  action: "criar" | "atualizar" | "erro";
  message: string;
};
export type ImportReport = { rows: ImportRow[]; imported: number };

export const importRecords = createServerFn({ method: "POST" })
  .validator((input: { format: "json" | "csv"; text: string; dryRun: boolean }) => input)
  .handler(async ({ data }): Promise<Result<ImportReport>> => {
    if (data.text.length > 1_000_000) return fail("Arquivo grande demais (limite de 1 MB).");
    let input: unknown[];
    try {
      input = parseImport(data.format === "csv" ? "csv" : "json", data.text);
    } catch (error) {
      const message =
        error instanceof SyntaxError ? "O JSON não é válido." : (error as Error).message;
      return fail(message);
    }
    if (!input.length || input.length > 500) return fail("Envie de 1 a 500 registros.");

    return adminOnly<ImportReport>(async (supabase) => {
      const existing = await supabase.from("opportunities").select("slug");
      if (existing.error) return fail(unexpectedError);
      const known = new Set(existing.data.map((row) => row.slug));
      const seen = new Set<string>();
      const valid = [];
      const rows: ImportRow[] = [];
      for (const [index, item] of input.entries()) {
        const parsed = recordSchema.safeParse(item);
        const line = index + 1;
        if (!parsed.success) {
          rows.push({ line, slug: "", action: "erro", message: issueText(parsed.error) });
          continue;
        }
        const { slug } = parsed.data;
        if (seen.has(slug)) {
          rows.push({ line, slug, action: "erro", message: "slug repetido no arquivo" });
          continue;
        }
        seen.add(slug);
        valid.push(parsed.data);
        rows.push({ line, slug, action: known.has(slug) ? "atualizar" : "criar", message: "" });
      }
      if (data.dryRun || rows.some((row) => row.action === "erro")) {
        return { ok: true, data: { rows, imported: 0 } };
      }
      const { data: imported, error } = await supabase.rpc("admin_import", { p: valid });
      if (error) return fail("O banco recusou o lote. Nada foi importado.");
      return { ok: true, data: { rows, imported: imported ?? 0 } };
    });
  });

export const reviewSuggestion = createServerFn({ method: "POST" })
  .validator((input: { id: string; approve: boolean }) => input)
  .handler(async ({ data }): Promise<Result> =>
    adminOnly(async (supabase) => {
      const found = await supabase
        .from("suggestions")
        .select("id, title, official_url, category, areas, description, status")
        .eq("id", data.id)
        .maybeSingle();
      const suggestion = found.data;
      if (found.error || !suggestion || suggestion.status !== "pendente") {
        return fail("Sugestão indisponível.");
      }
      if (data.approve) {
        // Aprovar cria um rascunho: publicar é outra decisão, depois de conferir a fonte.
        const slug = `${slugify(suggestion.title).slice(0, 70)}-${suggestion.id.slice(0, 6)}`;
        const { error } = await supabase.rpc("admin_upsert_opportunity", {
          p: {
            slug,
            title: suggestion.title,
            organizer: "A confirmar",
            category: suggestion.category,
            areas: suggestion.areas,
            summary: suggestion.description.slice(0, 200),
            description: suggestion.description,
            officialUrl: suggestion.official_url,
            published: false,
          },
        });
        if (error) return fail("Não foi possível criar o rascunho. Confira o link enviado.");
      }
      const { error } = await supabase
        .from("suggestions")
        .update({ status: data.approve ? "aprovada" : "rejeitada" })
        .eq("id", suggestion.id);
      return error ? fail(unexpectedError) : done;
    }),
  );
