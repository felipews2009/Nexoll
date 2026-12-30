import type { Client } from "pg";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { connect, createOpportunity } from "./helpers";

let db: Client;

beforeAll(async () => {
  db = await connect();
  await db.query("begin");
  await createOpportunity(db, {
    slug: "astro",
    title: "Olimpíada de Astronomia",
    category: "Olimpíadas Científicas",
    edition: {
      opens: "2000-01-01",
      deadline: "2099-01-01",
      levels: ["medio_1"],
      fee: "gratuita",
      modality: "presencial",
    },
  });
  await createOpportunity(db, {
    slug: "mat-sp",
    title: "Maratona de Matemática",
    category: "Competições",
    edition: { deadline: "2000-01-01", scope: "estadual", states: ["SP"], fee: "paga" },
  });
  await createOpportunity(db, {
    slug: "letras-rj",
    title: "Curso de Redação",
    category: "Cursos/IC",
    areas: ["Linguagens"],
    edition: { continuous: true, scope: "estadual", states: ["RJ"], modality: "presencial" },
  });
  await createOpportunity(db, { slug: "rascunho", published: false });
});

afterAll(async () => {
  await db.query("rollback");
  await db.end();
});

async function search(filters: Record<string, unknown> = {}) {
  const names = Object.keys(filters);
  const args = names.map((name, index) => `${name} => $${index + 1}`).join(", ");
  const result = await db.query<{ slug: string; total: string }>(
    `select (item).slug, total_count as total from public.search_catalog(${args})`,
    Object.values(filters),
  );
  return result.rows.map((row) => row.slug);
}

describe("busca", () => {
  it.each([
    ["sem acento", "matematica", "mat-sp"],
    ["com acento e maiúsculas", "ASTRONOMIA", "astro"],
    ["com erro de digitação", "astronmia", "astro"],
    ["pelo organizador e palavra do título", "redacao organizador", "letras-rj"],
  ])("%s", async (_name, query, slug) => {
    expect(await search({ p_query: query })).toContain(slug);
  });

  it("não mostra rascunhos e aceita caracteres especiais", async () => {
    expect(await search()).not.toContain("rascunho");
    expect(await search({ p_query: "%_,().'\"" })).toEqual([]);
  });
});

describe("filtros", () => {
  it("OU dentro do grupo e E entre grupos", async () => {
    const categories = ["Competições", "Cursos/IC"];
    expect((await search({ p_categories: categories })).sort()).toEqual(["letras-rj", "mat-sp"]);
    expect(await search({ p_categories: categories, p_areas: ["Linguagens"] })).toEqual([
      "letras-rj",
    ]);
  });

  it("por UF inclui o estado e as nacionais", async () => {
    expect((await search({ p_states: ["SP"] })).sort()).toEqual(["astro", "mat-sp"]);
  });

  it("por escolaridade, custo e modalidade", async () => {
    expect(await search({ p_levels: ["medio_1"] })).toEqual(["astro"]);
    expect(await search({ p_fees: ["gratuita"] })).toEqual(["astro"]);
    expect((await search({ p_modalities: ["presencial"] })).sort()).toEqual(["astro", "letras-rj"]);
  });

  it("cada registro cai em exatamente um status", async () => {
    const all = await search();
    const perStatus = [];
    for (const status of ["aberto", "em_breve", "a_confirmar", "encerrado"]) {
      perStatus.push(...(await search({ p_statuses: [status] })));
    }
    expect(perStatus.sort()).toEqual(all.sort());
  });

  it("ordena por prazo com encerradas por último, e de A a Z", async () => {
    expect((await search()).at(-1)).toBe("mat-sp");
    expect(await search({ p_sort: "az" })).toEqual(["letras-rj", "mat-sp", "astro"]);
  });
});
