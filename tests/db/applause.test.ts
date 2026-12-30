import { describe, expect, it } from "vitest";
import { actAs, connect, createOpportunity, createUser, rollback } from "./helpers";

describe("total de aplausos", () => {
  it("conta só conquistas de perfil público e não revela quem aplaudiu", async () => {
    const client = await connect();
    await rollback(client, async () => {
      const owner = await createUser(client, "18_mais");
      const fan = await createUser(client, "18_mais");
      const opportunity = await createOpportunity(client, { slug: "aplauso" });
      const entry = (
        await client.query<{ id: string }>(
          `insert into public.shelf_entries (user_id, opportunity_id, stage, result, year)
           values ($1, $2, 'conquistas', 'Bronze', 2026) returning id`,
          [owner, opportunity],
        )
      ).rows[0]!.id;
      await client.query("insert into public.achievement_applause values ($1, $2)", [entry, fan]);
      const count = () =>
        client.query("select total::int from public.applause_counts($1)", [[entry]]);

      await actAs(client, null);
      expect((await count()).rows).toEqual([]);
      await client.query("reset role");
      await client.query("update public.profiles set is_public = true where id = $1", [owner]);
      await actAs(client, null);
      expect((await count()).rows).toEqual([{ total: 1 }]);
    });
    await client.end();
  });
});
