import { describe, expect, it } from "vitest";
import { buildCalendar } from "../../src/domain/catalog/calendar";
import { parseSearch, quickActive, quickFilters } from "../../src/domain/catalog/filters";
import { closingSoon, deadlineText, formatDate, levelsText } from "../../src/domain/catalog/labels";

describe("filtros na URL", () => {
  it("descarta o que não conhece", () => {
    expect(
      parseSearch({
        q: "  obmep ",
        area: "Exatas,xx",
        uf: ["SP", "ZZ"],
        pagina: "-3",
        ordem: "x",
        hack: 1,
      }),
    ).toEqual({ q: "obmep", area: "Exatas", uf: "SP" });
  });
  it("mantém página e ordem válidas", () => {
    expect(parseSearch({ pagina: "2", ordem: "az" })).toEqual({ pagina: 2, ordem: "az" });
  });
});

describe("filtros rápidos", () => {
  it("liga, combina com os avançados, volta à página 1 e desliga", () => {
    const on = parseSearch({ rapido: "gratuitas", area: "Exatas", pagina: "3" });
    expect(on).toEqual({ area: "Exatas", taxa: "gratuita" });
    expect(parseSearch({ ...on, rapido: "gratuitas" })).toEqual({ area: "Exatas" });
  });
  it("só fica ativo quando o grupo é exatamente o do atalho", () => {
    const medio = quickFilters[2];
    expect(quickActive({ nivel: "medio_1,medio_2,medio_3" }, medio)).toBe(true);
    expect(quickActive({ nivel: "medio_2" }, medio)).toBe(false);
    expect(quickActive({ taxa: "gratuita,paga" }, quickFilters[1])).toBe(false);
  });
});

describe("cartão", () => {
  it("resume a escolaridade sem inventar", () => {
    expect(levelsText([])).toBe("A confirmar");
    expect(levelsText(["medio_3", "medio_1", "medio_2", "superior"])).toBe(
      "Ensino médio, Superior",
    );
    expect(levelsText(["medio_1", "medio_2"])).toBe("Médio (1º e 2º ano)");
  });
  it("avisa urgência só em inscrição aberta perto do fim", () => {
    expect(closingSoon("aberto", 7)).toBe(true);
    expect(closingSoon("aberto", 8)).toBe(false);
    expect(closingSoon("aberto", null)).toBe(false);
    expect(closingSoon("em_breve", 2)).toBe(false);
  });
});

describe("datas", () => {
  it("não muda o dia por causa de fuso", () => {
    expect(formatDate("2027-01-01")).toBe("01/01/2027");
    expect(formatDate(null)).toBe("A confirmar");
  });
  it("descreve o prazo conforme a situação", () => {
    expect(deadlineText("aberto", "2027-03-10", 0, null)).toBe("Último dia para se inscrever");
    expect(deadlineText("encerrado", "2027-03-10", null, null)).toBe("Encerrou em 10/03/2027");
    expect(deadlineText("aberto", null, null, null)).toBe("Inscrição contínua");
  });
});

describe("calendário", () => {
  const ics = buildCalendar(
    [{ id: "a", title: "Prazo: Olimpíada, fase; " + "ç".repeat(80), start: "2026-12-31" }],
    "https://exemplo.org/o",
    new Date("2026-01-01T00:00:00Z"),
  );
  it("usa dia inteiro e vira o ano", () => {
    expect(ics).toContain("DTSTART;VALUE=DATE:20261231");
    expect(ics).toContain("DTEND;VALUE=DATE:20270101");
  });
  it("escapa texto e respeita 75 octetos por linha", () => {
    expect(ics).toContain("\\, fase\\;");
    for (const line of ics.split("\r\n"))
      expect(new TextEncoder().encode(line).length).toBeLessThanOrEqual(75);
  });
});
