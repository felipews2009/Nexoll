import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { areas, categories, levels } from "~/domain/taxonomy";

const sql = readFileSync("supabase/migrations/20261228000100_extensions_types.sql", "utf8");

function enumValues(name: string) {
  const body = new RegExp(`create type public\\.${name} as enum \\(([^;]*)\\);`).exec(sql)?.[1];
  return [...(body ?? "").matchAll(/'([^']+)'/g)].map((match) => match[1]);
}

describe("taxonomia", () => {
  it.each([
    ["category", categories],
    ["area", areas],
    ["level_code", levels],
  ] as const)("o banco e o código concordam em %s", (name, values) => {
    expect(enumValues(name)).toEqual([...values]);
  });
});
