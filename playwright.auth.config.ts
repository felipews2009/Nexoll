import { defineConfig } from "@playwright/test";
import base from "./playwright.config";

const sim = "http://127.0.0.1:54999";

// Fluxos de conta contra o simulador. Exige DATABASE_URL de um Postgres local.
export default defineConfig({
  ...base,
  testDir: "tests/e2e-auth",
  use: { ...base.use, baseURL: "http://localhost:4174" },
  workers: 1,
  webServer: [
    {
      command: "node tests/auth-sim/server.mjs",
      url: `${sim}/health`,
      reuseExistingServer: false,
    },
    {
      command: "npm run build && npm run preview -- --port 4174 --strictPort",
      url: "http://localhost:4174",
      reuseExistingServer: false,
      timeout: 180_000,
      env: { VITE_SUPABASE_URL: sim, VITE_SUPABASE_PUBLISHABLE_KEY: "chave-de-teste" },
    },
  ],
});
