import type { Client } from "pg";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { actAs, connect, createUser, errorOf, rollback } from "./helpers";

let db: Client;
beforeAll(async () => {
  db = await connect();
});
afterAll(() => db.end());

const post = `insert into public.posts (author_id, type, title, body)
              values ($1, 'dica', 'Uma dica', 'Texto') returning id`;
const moderate = "select public.moderate_content('post', $1, 'publicado', 'Aprovado', $2)";

async function team() {
  const author = await createUser(db, "18_mais");
  const reporter = await createUser(db, "18_mais");
  const moderator = await createUser(db, "18_mais");
  await db.query("insert into public.user_roles values ($1, 'moderator')", [moderator]);
  await actAs(db, author);
  const id = (await db.query<{ id: string }>(post, [author])).rows[0]?.id ?? "";
  return { author, reporter, moderator, id };
}

const state = async (id: string) =>
  (
    await db.query<{ status: string; seen: string }>(
      "select status, updated_at::text as seen from public.posts where id = $1",
      [id],
    )
  ).rows[0];

describe("achados da revisão de segurança", () => {
  it("não aprova um texto diferente do que foi lido", () =>
    rollback(db, async () => {
      const { moderator, id } = await team();
      await actAs(db, moderator);
      expect(await errorOf(db, moderate, [id, "2000-01-01T00:00:00Z"])).toMatch(
        /conteudo_alterado/,
      );
      await db.query(moderate, [id, (await state(id))?.seen]);
      expect((await state(id))?.status).toBe("publicado");
    }));

  it("autor não apaga publicação denunciada; ela só sai do ar", () =>
    rollback(db, async () => {
      const { author, reporter, moderator, id } = await team();
      await actAs(db, reporter);
      await db.query(
        "insert into public.reports (reporter_id, post_id, reason) values ($1, $2, 'ofensivo')",
        [reporter, id],
      );
      await actAs(db, author);
      await db.query("delete from public.posts where id = $1", [id]);
      await actAs(db, moderator);
      expect((await state(id))?.status).toBe("oculto");
      expect((await db.query("select 1 from public.reports")).rowCount).toBe(1);
    }));

  it("apagar e publicar de novo não zera o limite", () =>
    rollback(db, async () => {
      const author = await createUser(db, "18_mais");
      await actAs(db, author);
      for (let i = 0; i < 5; i += 1) await db.query(post, [author]);
      await db.query("delete from public.posts");
      expect(await errorOf(db, post, [author])).toMatch(/limite_de_envio/);
    }));

  it("sem idade informada nada é gravado", () =>
    rollback(db, async () => {
      const user = await createUser(db, null);
      await actAs(db, user);
      const goal = "insert into public.goals (user_id, title) values ($1, 'Estudar')";
      expect(await errorOf(db, goal, [user])).toMatch(/row-level security/);
    }));
});
