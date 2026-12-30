import { describe, expect, it } from "vitest";
import { buildCalendar } from "../../src/domain/catalog/calendar";
import { parseSearch } from "../../src/domain/catalog/filters";
import { deadlineText, formatDate } from "../../src/domain/catalog/labels";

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
