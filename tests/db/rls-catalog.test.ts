import type { Client } from "pg";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { actAs, connect, createOpportunity, createUser, errorOf, rollback } from "./helpers";

let db: Client;
beforeAll(async () => {
  db = await connect();
});
afterAll(() => db.end());

const insert = `insert into public.opportunities
  (slug, title, organizer, category, summary, official_url)
  values ('intruso', 'Intruso', 'Ninguém', 'Vestibulares', 'x', 'https://example.org')`;

describe("catálogo", () => {
  it("toda tabela pública tem RLS ligada", async () => {
    const result = await db.query(
      "select tablename from pg_tables where schemaname = 'public' and not rowsecurity",
    );
    expect(result.rows).toEqual([]);
  });

  it("visitante vê só o publicado e não escreve", () =>
    rollback(db, async () => {
      await createOpportunity(db, { slug: "publica" });
      await createOpportunity(db, { slug: "rascunho", published: false });
      await actAs(db, null);
      const rows = await db.query("select slug from public.opportunities");
      expect(rows.rows).toEqual([{ slug: "publica" }]);
      expect(await errorOf(db, insert)).toMatch(/permission denied/);
      expect(await errorOf(db, "select verified_by from public.opportunity_editions")).toMatch(
        /permission denied/,
      );
    }));

  it("visitante e estudante usam a busca e a view", () =>
    rollback(db, async () => {
      await createOpportunity(db, { slug: "publica", edition: { continuous: true } });
      await createOpportunity(db, { slug: "rascunho", published: false });
      const search = "select (item).slug, (item).status from public.search_catalog()";
      for (const user of [null, await createUser(db, "de_13_a_15")]) {
        await db.query("reset role");
        await actAs(db, user);
        expect((await db.query(search)).rows).toEqual([{ slug: "publica", status: "aberto" }]);
        expect((await db.query("select slug from public.catalog_view")).rows).toHaveLength(1);
      }
    }));

  it("só admin escreve", () =>
    rollback(db, async () => {
      const student = await createUser(db, "18_mais");
      const admin = await createUser(db, "18_mais");
      await db.query("insert into public.user_roles values ($1, 'admin')", [admin]);
      await actAs(db, student);
      expect(await errorOf(db, insert)).toMatch(/row-level security/);
      expect(
        await errorOf(db, "insert into public.user_roles values ($1, 'admin')", [student]),
      ).toMatch(/permission denied/);
      await actAs(db, admin);
      expect(await errorOf(db, insert)).toBeNull();
    }));

  it("não publica edição sem fonte", () =>
    rollback(db, async () => {
      const id = await createOpportunity(db, { slug: "sem-fonte", edition: null });
      const sql = `insert into public.opportunity_editions (opportunity_id, year, published)
                   values ($1, 2027, true)`;
      expect(await errorOf(db, sql, [id])).toMatch(/check constraint/);
    }));
});
