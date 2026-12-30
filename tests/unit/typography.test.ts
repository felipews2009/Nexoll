import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

const sources = readdirSync("src", { recursive: true, encoding: "utf8" })
  .filter((file) => /\.(css|tsx?)$/.test(file) && !file.endsWith(".gen.ts"))
  .map((file) => ({ file, text: readFileSync(join("src", file), "utf8") }));

function toPx(value: string, unit: string) {
  return unit === "px" ? Number(value) : Number(value) * 16;
}

describe("tamanho mínimo de texto", () => {
  it("nenhuma fonte fica abaixo de 12 px", () => {
    const pattern = /(?:font-size:\s*|--text-[a-z0-9]+:\s*|text-\[)(\d*\.?\d+)(px|rem|em)/g;
    const small = sources.flatMap(({ file, text }) =>
      [...text.matchAll(pattern)]
        .filter((match) => toPx(match[1] as string, match[2] as string) < 12)
        .map((match) => `${file}: ${match[0]}`),
    );
    expect(small).toEqual([]);
  });
});
