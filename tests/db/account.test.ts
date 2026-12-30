import type { Client } from "pg";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { actAs, connect, createOpportunity, createUser, errorOf, rollback } from "./helpers";

let db: Client;
beforeAll(async () => {
  db = await connect();
});
afterAll(async () => {
  await db.end();
});

const count = async (table: string, column: string, id: string) => {
  const result = await db.query(`select 1 from ${table} where ${column} = $1`, [id]);
  return result.rowCount;
};

describe("exclusão da própria conta", () => {
  it("visitante não pode chamar", () =>
    rollback(db, async () => {
      await actAs(db, null);
      expect(await errorOf(db, "select public.delete_my_account()")).toMatch(/permission denied/);
    }));

  it("apaga a conta e os dados, sem tocar em outras contas", () =>
    rollback(db, async () => {
      const opportunity = await createOpportunity(db, { slug: "exclusao" });
      const me = await createUser(db, "18_mais");
      const other = await createUser(db, "18_mais");
      await actAs(db, me);
      await db.query("insert into public.goals (user_id, title) values ($1, 'Meta')", [me]);
      await db.query(
        "insert into public.shelf_entries (user_id, opportunity_id, stage) values ($1,$2,'radar')",
        [me, opportunity],
      );
      await db.query("select public.delete_my_account()");
      await db.query("reset role");
      expect(await count("auth.users", "id", me)).toBe(0);
      expect(await count("public.profiles", "id", me)).toBe(0);
      expect(await count("public.goals", "user_id", me)).toBe(0);
      expect(await count("public.shelf_entries", "user_id", me)).toBe(0);
      expect(await count("public.profiles", "id", other)).toBe(1);
    }));
});
