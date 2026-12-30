import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { Client } from "pg";
import type { TestProject } from "vitest/node";

const database = "nexoll_test";

export default async function setup(project: TestProject) {
  const base = process.env["DATABASE_URL"];
  if (!base) throw new Error("Defina DATABASE_URL (veja o README, seção Testes do banco).");
  const url = new URL(base);
  // Proteção: estes testes apagam e recriam bancos.
  if (!["localhost", "127.0.0.1"].includes(url.hostname)) {
    throw new Error("Os testes do banco só rodam contra um Postgres local.");
  }

  const admin = new Client({ connectionString: base });
  await admin.connect();
  await admin.query(`drop database if exists ${database} with (force)`);
  await admin.query(`create database ${database}`);
  await admin.end();

  url.pathname = `/${database}`;
  const client = new Client({ connectionString: url.toString() });
  await client.connect();
  const migrations = "supabase/migrations";
  const files = [
    "tests/db/supabase-shim.sql",
    ...readdirSync(migrations)
      .sort()
      .map((file) => join(migrations, file)),
    "supabase/seed.sql",
  ];
  for (const file of files) await client.query(readFileSync(file, "utf8"));
  await client.end();
  project.provide("databaseUrl", url.toString());
}

declare module "vitest" {
  export interface ProvidedContext {
    databaseUrl: string;
  }
}
