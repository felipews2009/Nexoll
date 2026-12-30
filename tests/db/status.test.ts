import type { Client } from "pg";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { connect, createEdition, createOpportunity, rollback } from "./helpers";

let db: Client;
beforeAll(async () => {
  db = await connect();
});
afterAll(() => db.end());

const today = "2027-03-10";

describe("regra de status", () => {
  it.each([
    ["contínua, mesmo com prazo vencido", true, "2027-01-01", null, "aberto"],
    ["sem prazo", false, null, "2027-03-01", "a_confirmar"],
    ["sem prazo e abertura futura", false, null, "2027-04-01", "a_confirmar"],
    ["prazo ontem", false, "2027-03-09", "2027-03-01", "encerrado"],
    ["abre amanhã", false, "2027-04-01", "2027-03-11", "em_breve"],
    ["abre hoje", false, "2027-04-01", "2027-03-10", "aberto"],
    ["último dia", false, "2027-03-10", "2027-03-01", "aberto"],
    ["sem abertura, prazo futuro", false, "2027-04-01", null, "a_confirmar"],
    ["sem abertura, prazo hoje", false, "2027-03-10", null, "a_confirmar"],
  ])("%s", async (_name, continuous, deadline, opens, expected) => {
    const result = await db.query("select public.opportunity_status($1, $2, $3, $4) as status", [
      continuous,
      deadline,
      opens,
      today,
    ]);
    expect(result.rows[0].status).toBe(expected);
  });
});

describe("hoje em America/Sao_Paulo", () => {
  it.each([
    ["21h em Brasília (já é o dia seguinte em UTC)", "2027-03-11T00:00:00Z", "2027-03-10"],
    ["23h59 em Brasília", "2027-03-11T02:59:59Z", "2027-03-10"],
    ["0h em Brasília", "2027-03-11T03:00:00Z", "2027-03-11"],
  ])("%s", async (_name, instant, expected) => {
    const result = await db.query("select public.today_sp($1)::text as day", [instant]);
    expect(result.rows[0].day).toBe(expected);
  });
});

describe("catalog_view", () => {
  const status = async (slug: string) => {
    const result = await db.query(
      "select status, days_left, edition_year from public.catalog_view where slug = $1",
      [slug],
    );
    return result.rows[0];
  };

  it("usa a edição publicada mais recente", () =>
    rollback(db, async () => {
      const id = await createOpportunity(db, {
        slug: "duas-edicoes",
        edition: { year: 2026, deadline: "2000-01-01" },
      });
      await createEdition(db, id, { year: 2027, continuous: true });
      await createEdition(db, id, { year: 2028, published: false });
      expect(await status("duas-edicoes")).toMatchObject({ status: "aberto", edition_year: 2027 });
    }));

  it("sem edição publicada fica a confirmar", () =>
    rollback(db, async () => {
      await createOpportunity(db, { slug: "sem-edicao", edition: null });
      expect(await status("sem-edicao")).toMatchObject({ status: "a_confirmar", days_left: null });
    }));
});
