import { describe, expect, it } from "vitest";
import { catalogNotes, compare, datesIn } from "../../scripts/watch-lib.mjs";

describe("vigia das fontes", () => {
  it("extrai só as datas do texto visível", () => {
    const html =
      "<script>var d='01/01/2020'</script><p>Inscrições até 8 de Março de 2027; prova em 18/03/2027.</p>";
    expect(datesIn(html)).toEqual(["18/03/2027", "8 de marco de 2027"]);
  });

  it("a primeira visita não gera aviso; data nova gera", () => {
    const first = compare(undefined, { status: "ok", dates: ["1/02/2027"] });
    expect(first.note).toBe("");
    expect(compare(first.state, { status: "ok", dates: ["1/02/2027"] }).note).toBe("");
    expect(compare(first.state, { status: "ok", dates: ["5/03/2027"] }).note).toContain(
      "5/03/2027",
    );
  });

  it("site que nunca abriu vai para a conferência manual, sem alarme semanal", () => {
    const once = compare(undefined, { status: "erro", detail: "erro 403" });
    const twice = compare(once.state, { status: "erro", detail: "erro 403" });
    expect(twice).toMatchObject({ note: "", manual: true });
  });

  it("404 avisa na hora; outra falha, só na segunda visita", () => {
    expect(compare(undefined, { status: "sumiu", detail: "erro 404" }).note).toContain(
      "fora do ar",
    );
    const worked = compare(undefined, { status: "ok", dates: [] });
    const once = compare(worked.state, { status: "erro", detail: "erro 503" });
    expect(once.note).toBe("");
    expect(compare(once.state, { status: "erro", detail: "erro 503" }).note).toContain("2 visitas");
  });

  it("aponta prazo vencido e verificação antiga", () => {
    const edition = {
      registration_deadline: "2027-01-08",
      continuous_enrollment: false,
      verified_at: "2026-12-30",
    };
    expect(catalogNotes(edition, "2027-01-08")).toEqual([]);
    expect(catalogNotes(edition, "2027-01-09")).toEqual(["prazo de inscrição vencido"]);
    expect(catalogNotes(edition, "2027-06-01")).toHaveLength(2);
  });
});
