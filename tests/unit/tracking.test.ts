import { describe, expect, it } from "vitest";
import { monthWeeks, parseMonth, shiftMonth } from "../../src/domain/shelf/month";
import {
  closingThisWeek,
  defaultSettings,
  relatedToCollections,
  reminders,
  type Tracked,
} from "../../src/domain/shelf/tracking";

const item = (rest: Partial<Tracked>): Tracked => ({
  opportunityId: "a",
  title: "A",
  slug: "a",
  progress: "interesse",
  deadline: "2027-01-07",
  daysLeft: 5,
  status: "aberto",
  category: "Vestibulares",
  areas: ["Exatas"],
  collectionIds: ["c"],
  ...rest,
});
const days = (rest: Partial<Tracked>, settings = defaultSettings) =>
  reminders([item(rest)], settings, []).map((r) => r.days);

describe("lembretes", () => {
  it("usa a antecedência já alcançada", () => {
    expect(days({ daysLeft: 8 })).toEqual([]);
    expect(days({ daysLeft: 5 })).toEqual([7]);
    expect(days({ daysLeft: 2 })).toEqual([3]);
    expect(days({ daysLeft: 0 })).toEqual([1]);
    expect(days({ daysLeft: 2 }, { ...defaultSettings, three: false })).toEqual([7]);
  });
  it("não avisa sem prazo, quem já se inscreveu ou quem desativou", () => {
    expect(days({ deadline: null, daysLeft: null })).toEqual([]);
    expect(days({ progress: "inscrito" })).toEqual([]);
    expect(days({}, { ...defaultSettings, enabled: false })).toEqual([]);
  });
  it("não repete: nem por edição duplicada, nem depois de visto", () => {
    expect(reminders([item({}), item({})], defaultSettings, [])).toHaveLength(1);
    const seen = [{ opportunityId: "a", deadline: "2027-01-07", days: 7 }];
    expect(reminders([item({})], defaultSettings, seen)).toEqual([]);
    // Prazo novo é um aviso novo.
    expect(reminders([item({ deadline: "2027-01-08" })], defaultSettings, seen)).toHaveLength(1);
  });
});

describe("resumo da semana", () => {
  it("separa o que encerra em 7 dias", () => {
    expect(closingThisWeek([item({ daysLeft: 7 })])).toHaveLength(1);
    expect(closingThisWeek([item({ daysLeft: 8 })])).toEqual([]);
    expect(closingThisWeek([item({ progress: "nao_participar" })])).toEqual([]);
  });
  it("relaciona novidade por categoria e área, sem repetir o que já está salvo", () => {
    const fresh = { id: "b", slug: "b", title: "B", areas: ["Exatas" as const] };
    const collections = [{ id: "c", name: "Vestibulares 2027" }];
    const related = relatedToCollections(
      [
        { ...fresh, category: "Vestibulares" },
        { ...fresh, id: "d", category: "Competições" },
        { ...fresh, id: "a", category: "Vestibulares" },
      ],
      [item({})],
      collections,
    );
    expect(related.map((r) => [r.id, r.collections])).toEqual([["b", ["Vestibulares 2027"]]]);
  });
});

describe("calendário", () => {
  it("monta as semanas e atravessa o ano", () => {
    expect(shiftMonth("2027-01", -1)).toBe("2026-12");
    expect(parseMonth("2027-13", "2027-01-02")).toBe("2027-01");
    const weeks = monthWeeks("2027-01");
    expect(weeks[0]).toEqual([null, null, null, null, null, 1, 2]);
    expect(weeks.every((week) => week.length === 7)).toBe(true);
  });
});
