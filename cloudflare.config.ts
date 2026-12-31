import { defineConfig } from "cf/config";

export default defineConfig({
  worker: {
    name: "nexoll",
    compatibilityDate: "2026-12-01",
    compatibilityFlags: ["nodejs_compat"],
    entrypoint: "./src/server.ts",
    observability: {
      enabled: true,
    },
  },
});
