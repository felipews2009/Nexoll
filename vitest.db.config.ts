import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    include: ["tests/db/**/*.test.ts"],
    environment: "node",
    globalSetup: "tests/db/globalSetup.ts",
    fileParallelism: false,
  },
});
