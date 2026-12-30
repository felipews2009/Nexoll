import { describe, expect, it } from "vitest";
import { parseCsv, parseImport } from "../../src/domain/admin/parse";
import { recordSchema, slugify } from "../../src/domain/admin/record";

const base = {
  slug: "teste",
  title: "Teste",
  organizer: "Org",
  category: "Vestibulares",
  areas: ["Exatas"],
  summary: "Resumo",
  officialUrl: "https://example.org",
};

describe("importador", () => {
  it("lê CSV com aspas, separador ; e quebra de linha na célula", () => {
    expect(parseCsv('a;b\n"x;y";"linha 1\nlinha ""2"""\n')).toEqual([
      ["a", "b"],
      ["x;y", 'linha 1\nlinha "2"'],
    ]);
  });
  it("monta registro e edição a partir do CSV", () => {
    const [row] = parseImport(
      "csv",
      "slug,title,organizer,category,areas,summary,officialUrl,year,sourceUrl,states\n" +
        "teste,Teste,Org,Vestibulares,Exatas,Resumo,https://example.org,2027,https://example.org/e,SP;RJ",
    );
    expect(recordSchema.parse(row).edition?.states).toEqual(["SP", "RJ"]);
  });
  it("recusa coluna desconhecida", () => {
    expect(() => parseImport("csv", "slug,xpto\na,b")).toThrow("xpto");
  });
});

describe("registro", () => {
  it("não publica edição sem fonte", () => {
    const result = recordSchema.safeParse({ ...base, published: true, edition: { year: 2027 } });
    expect(result.success).toBe(false);
  });
  it("recusa datas impossíveis e links sem esquema", () => {
    expect(
      recordSchema.safeParse({ ...base, edition: { year: 2027, deadline: "2027-02-30" } }).success,
    ).toBe(false);
    expect(recordSchema.safeParse({ ...base, officialUrl: "example.org" }).success).toBe(false);
  });
  it("gera endereço sem acento", () => {
    expect(slugify("Olimpíada de Física! 2027")).toBe("olimpiada-de-fisica-2027");
  });
});
