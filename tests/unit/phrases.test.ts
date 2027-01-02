import { describe, expect, it } from "vitest";
import { phraseOfDay, phrases } from "~/domain/phrases";

describe("frase do dia", () => {
  it("troca à meia-noite de Brasília, não à de Londres", () => {
    const evening = phraseOfDay(new Date("2027-01-01T23:00:00-03:00"));
    expect(phraseOfDay(new Date("2027-01-01T00:00:00-03:00"))).toBe(evening);
    expect(phraseOfDay(new Date("2027-01-02T00:00:00-03:00"))).not.toBe(evening);
  });

  it("passa por todas antes de repetir", () => {
    const start = Date.parse("2027-01-01T12:00:00Z");
    const seen = phrases.map((_, i) => phraseOfDay(new Date(start + i * 86_400_000)));
    expect(new Set(seen).size).toBe(phrases.length);
  });
});
