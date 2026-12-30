import { describe, expect, it } from "vitest";
import { actAs, connect, createUser, errorOf, rollback } from "./helpers";

const record = (slug: string, extra: object = {}) => ({
  slug,
  title: "Título",
  organizer: "Org",
  category: "Vestibulares",
  areas: ["Exatas"],
  summary: "Resumo",
  officialUrl: "https://example.org",
  published: true,
  edition: { year: 2027, sourceUrl: "https://example.org/e", levels: ["medio_3"] },
  ...extra,
});

describe("importação do admin", () => {
  it("cria, atualiza sem duplicar e desfaz o lote com erro; usuário comum não grava", async () => {
    const client = await connect();
    await rollback(client, async () => {
      const admin = await createUser(client, "18_mais");
      const user = await createUser(client, "18_mais");
      await client.query("insert into public.user_roles values ($1, 'admin')", [admin]);
      const run = "select public.admin_import($1::jsonb)";

      await actAs(client, user);
      expect(await errorOf(client, run, [JSON.stringify([record("a")])])).toMatch(
        /security|permission/,
      );

      await actAs(client, admin);
      await client.query(run, [JSON.stringify([record("a")])]);
      await client.query(run, [JSON.stringify([record("a", { title: "Novo" })])]);
      const rows = await client.query(
        "select title, edition_year from public.catalog_view where slug = 'a'",
      );
      expect(rows.rows).toEqual([{ title: "Novo", edition_year: 2027 }]);

      const bad = [record("b"), record("c", { category: "Outra" })];
      expect(await errorOf(client, run, [JSON.stringify(bad)])).not.toBeNull();
      expect((await client.query("select 1 from public.opportunities")).rowCount).toBe(1);
    });
    await client.end();
  });
});
