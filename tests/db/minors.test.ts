import type { Client } from "pg";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { actAs, connect, createUser, errorOf, rollback } from "./helpers";

let db: Client;
beforeAll(async () => {
  db = await connect();
});
afterAll(() => db.end());

const post = `insert into public.posts (author_id, type, title, body)
              values ($1, 'dica', 'Uma dica', 'Texto da dica')`;
const goPublic = "update public.profiles set is_public = true where id = $1";

describe("proteção de menores", () => {
  it("recusa cadastro abaixo de 13 anos", () =>
    rollback(db, async () => {
      const sql = `insert into auth.users (raw_user_meta_data) values ('{"age_range":"ate_12"}')`;
      expect(await errorOf(db, sql)).toMatch(/idade_minima/);
    }));

  it.each([null, "de_13_a_15", "16"])("faixa %s: perfil privado e sem publicar", (age) =>
    rollback(db, async () => {
      const user = await createUser(db, age);
      await actAs(db, user);
      expect(await errorOf(db, goPublic, [user])).toMatch(/public_profile_needs_age/);
      expect(await errorOf(db, post, [user])).toMatch(/row-level security/);
    }),
  );

  it.each(["17", "18_mais"])("faixa %s: pode publicar, mas entra na moderação", (age) =>
    rollback(db, async () => {
      const user = await createUser(db, age);
      await actAs(db, user);
      expect(await errorOf(db, goPublic, [user])).toBeNull();
      expect(await errorOf(db, post, [user])).toBeNull();
      const rows = await db.query("select status from public.posts");
      expect(rows.rows).toEqual([{ status: "pendente" }]);
    }),
  );

  it("o usuário não aumenta a própria faixa; reduzir fecha o perfil", () =>
    rollback(db, async () => {
      const young = await createUser(db, "de_13_a_15");
      await actAs(db, young);
      const raise = "update public.profiles set age_range = '18_mais' where id = $1";
      expect(await errorOf(db, raise, [young])).toMatch(/faixa_etaria_bloqueada/);

      await db.query("reset role");
      const adult = await createUser(db, "18_mais");
      await actAs(db, adult);
      await db.query(goPublic, [adult]);
      await db.query("update public.profiles set age_range = '16' where id = $1", [adult]);
      const mine = await db.query("select is_public from public.my_profile()");
      expect(mine.rows).toEqual([{ is_public: false }]);
    }));

  it("a faixa etária nunca é pública", () =>
    rollback(db, async () => {
      await actAs(db, null);
      expect(await errorOf(db, "select age_range from public.profiles")).toMatch(
        /permission denied/,
      );
    }));
});
