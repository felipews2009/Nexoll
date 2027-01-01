import type { Client } from "pg";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { actAs, connect, createOpportunity, createUser, errorOf, rollback } from "./helpers";

let db: Client;
beforeAll(async () => {
  db = await connect();
});
afterAll(() => db.end());

const post = `insert into public.posts (author_id, type, title, body)
              values ($1, 'dica', 'Uma dica', 'Texto')`;

describe("conteúdo e privacidade", () => {
  it("autor não se autoaprova quando o filtro segura o texto", () =>
    rollback(db, async () => {
      const author = await createUser(db, "18_mais");
      await actAs(db, author);
      await db.query(post.replace("'Texto'", "'seu idiota'"), [author]);
      await db.query("update public.posts set status = 'publicado'");
      expect((await db.query("select status from public.posts")).rows[0].status).toBe("pendente");
      await actAs(db, null);
      expect((await db.query("select * from public.posts")).rows).toEqual([]);
    }));

  it("limita o envio a 5 publicações por dia", () =>
    rollback(db, async () => {
      const author = await createUser(db, "18_mais");
      await actAs(db, author);
      for (let i = 0; i < 5; i += 1) await db.query(post, [author]);
      expect(await errorOf(db, post, [author])).toMatch(/limite_de_envio/);
    }));

  it("metas e estante privada são só do dono", () =>
    rollback(db, async () => {
      const opportunity = await createOpportunity(db, { slug: "salva" });
      const owner = await createUser(db, "18_mais");
      const other = await createUser(db, "18_mais");
      await actAs(db, owner);
      await db.query("insert into public.goals (user_id, title) values ($1, 'Estudar')", [owner]);
      const save = "insert into public.shelf_entries (user_id, opportunity_id) values ($1, $2)";
      await db.query(save, [owner, opportunity]);
      expect(await errorOf(db, save, [owner, opportunity])).toMatch(/duplicate key/);
      await actAs(db, other);
      expect((await db.query("select * from public.goals")).rows).toEqual([]);
      expect((await db.query("select * from public.shelf_entries")).rows).toEqual([]);
      expect(await errorOf(db, save, [owner, opportunity])).toMatch(/row-level security/);
    }));

  it("seguidores sobrevivem à troca de nome; excluir a conta não deixa órfãos", () =>
    rollback(db, async () => {
      const followed = await createUser(db, "18_mais");
      const fan = await createUser(db, "18_mais");
      const opportunity = await createOpportunity(db, { slug: "trofeu" });
      await db.query("update public.profiles set is_public = true where id = $1", [followed]);
      const entry = await db.query(
        `insert into public.shelf_entries (user_id, opportunity_id, stage, result, year)
         values ($1, $2, 'conquistas', 'Finalista', 2026) returning id`,
        [followed, opportunity],
      );
      await actAs(db, fan);
      await db.query("insert into public.follows (follower_id, followed_id) values ($1, $2)", [
        fan,
        followed,
      ]);
      await db.query(
        "insert into public.achievement_applause (entry_id, user_id) values ($1, $2)",
        [entry.rows[0].id, fan],
      );
      await db.query("reset role");
      await db.query("update public.profiles set username = 'novo_nome' where id = $1", [followed]);
      expect((await db.query("select * from public.follows")).rowCount).toBe(1);
      await db.query("delete from auth.users where id = $1", [followed]);
      expect((await db.query("select * from public.follows")).rowCount).toBe(0);
      expect((await db.query("select * from public.achievement_applause")).rowCount).toBe(0);
    }));

  it("o autor vê o motivo da remoção e recorre uma vez", () =>
    rollback(db, async () => {
      const author = await createUser(db, "18_mais");
      const moderator = await createUser(db, "18_mais");
      await db.query("insert into public.user_roles values ($1, 'moderator')", [moderator]);
      await actAs(db, moderator);
      const log = await db.query(
        `insert into public.moderation_log (moderator_id, subject_id, action, reason)
         values ($1, $2, 'oculto', 'Contém dado pessoal') returning id`,
        [moderator, author],
      );
      await actAs(db, author);
      const appeal = "select public.appeal_moderation($1, 'Peço revisão')";
      expect(await errorOf(db, appeal, [log.rows[0].id])).toBeNull();
      expect(await errorOf(db, appeal, [log.rows[0].id])).toMatch(/recurso_indisponivel/);
    }));
});
