import { describe, expect, it } from "vitest";
import { accountReason } from "../../src/domain/auth/reason";
import { demoShelf } from "../../src/domain/shelf/demo";
import { countByGroup, upcomingDeadlines } from "../../src/domain/shelf/summary";

const items = demoShelf(new Date("2027-01-02T15:00:00Z"));

describe("resumo da estante", () => {
  it("conta por etapa e lista só os três prazos mais próximos em aberto", () => {
    expect(countByGroup(items)).toEqual({ radar: 3, andamento: 2, conquistas: 1 });
    expect(upcomingDeadlines(items).map((item) => item.daysLeft)).toEqual([5, 12, 18]);
  });
  it("marca todo item da demonstração como exemplo, sem link para o catálogo", () => {
    for (const item of items) {
      expect(item.title).toContain("(exemplo)");
      expect(item.slug).toBeNull();
    }
  });
});

describe("explicação no login", () => {
  it("fala do que a pessoa tentou fazer", () => {
    expect(accountReason("/oportunidades/x")).toContain("salvar");
    expect(accountReason("/conta")).toBeNull();
  });
});
