import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import pg from "pg";

const name = "nexoll_e2e";

/** Recria o banco com as migrações e devolve um executor que respeita o RLS. */
export async function createDatabase(base) {
  if (!base) throw new Error("Defina DATABASE_URL apontando para um Postgres local.");
  const url = new URL(base);
  if (!["localhost", "127.0.0.1"].includes(url.hostname)) {
    throw new Error("O simulador só usa Postgres local.");
  }
  const admin = new pg.Client({ connectionString: base });
  await admin.connect();
  await admin.query(`drop database if exists ${name} with (force)`);
  await admin.query(`create database ${name}`);
  await admin.end();

  url.pathname = `/${name}`;
  const pool = new pg.Pool({ connectionString: url.toString() });
  const migrations = "supabase/migrations";
  const files = [
    "tests/db/supabase-shim.sql",
    ...readdirSync(migrations)
      .sort()
      .map((file) => join(migrations, file)),
  ];
  for (const file of files) await pool.query(readFileSync(file, "utf8"));

  return {
    query: (sql, params) => pool.query(sql, params),
    async asUser(userId, sql, params) {
      const client = await pool.connect();
      try {
        await client.query("begin");
        await client.query("select set_config('request.jwt.claim.sub', $1, true)", [userId ?? ""]);
        await client.query(userId ? "set local role authenticated" : "set local role anon");
        const result = await client.query(sql, params);
        await client.query("commit");
        return result;
      } catch (error) {
        await client.query("rollback");
        throw error;
      } finally {
        client.release();
      }
    },
  };
}
