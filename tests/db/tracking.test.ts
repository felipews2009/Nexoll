import type { Client } from "pg";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { actAs, connect, createOpportunity, createUser, errorOf, rollback } from "./helpers";

let db: Client;
beforeAll(async () => {
  db = await connect();
});
afterAll(() => db.end());

describe("acompanhamento de prazos", () => {
  it("registra a mudança de data só de edição publicada", () =>
    rollback(db, async () => {
      const id = await createOpportunity(db, {
        slug: "muda",
        edition: { deadline: "2099-05-10" },
      });
      await db.query(
        "update public.opportunity_editions set registration_deadline = '2099-06-01' where opportunity_id = $1",
        [id],
      );
      await db.query(
        "update public.opportunity_editions set fee_type = 'gratuita' where opportunity_id = $1",
        [id],
      );
      const { rows } = await db.query(
        "select field, new_date::text from public.date_changes where opportunity_id = $1",
        [id],
      );
      expect(rows).toEqual([{ field: "prazo", new_date: "2099-06-01" }]);
      const user = await createUser(db, "18_mais");
      await actAs(db, user);
      expect(await errorOf(db, "delete from public.date_changes")).toMatch(/permission denied/);
    }));

  it("preferências e avisos vistos são só do dono e não repetem", () =>
    rollback(db, async () => {
      const opportunity = await createOpportunity(db, { slug: "aviso" });
      const owner = await createUser(db, "18_mais");
      const other = await createUser(db, "18_mais");
      const read = "insert into public.reminder_reads values ($1, $2, '2099-05-10', 7)";
      await actAs(db, owner);
      await db.query(read, [owner, opportunity]);
      expect(await errorOf(db, read, [owner, opportunity])).toMatch(/duplicate key/);
      await db.query("insert into public.reminder_settings (user_id, three) values ($1, false)", [
        owner,
      ]);
      await actAs(db, other);
      expect((await db.query("select * from public.reminder_reads")).rows).toEqual([]);
      expect((await db.query("select * from public.reminder_settings")).rows).toEqual([]);
      expect(await errorOf(db, read, [owner, opportunity])).toMatch(/row-level security/);
    }));
});
