import { readFileSync } from "node:fs";
import { describe, expect, inject, it } from "vitest";
import { generateTypes } from "../../scripts/gen-types.mjs";

describe("tipos do banco", () => {
  it("src/lib/database.types.ts está em dia com as migrações", async () => {
    const generated = await generateTypes(inject("databaseUrl"));
    expect(readFileSync("src/lib/database.types.ts", "utf8")).toBe(generated);
  });
});
