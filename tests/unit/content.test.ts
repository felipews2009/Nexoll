import { describe, expect, it } from "vitest";
import data from "../../content/oportunidades.json";
import { recordSchema } from "~/domain/admin/record";

describe("conteúdo publicado", () => {
  const records = data.map((item) => recordSchema.parse(item));

  it("tem endereços únicos", () => {
    expect(new Set(records.map((r) => r.slug)).size).toBe(records.length);
  });

  it("só tem datas com fonte e data de verificação", () => {
    for (const { slug, edition } of records) {
      if (!edition) continue;
      expect(edition.sourceUrl, slug).toBeTruthy();
      expect(edition.verifiedAt, slug).toBeTruthy();
    }
  });
});
