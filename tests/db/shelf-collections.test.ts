import type { Client } from "pg";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { actAs, connect, createOpportunity, createUser, errorOf, rollback } from "./helpers";

let db: Client;
beforeAll(async () => {
  db = await connect();
});
afterAll(() => db.end());

// A oportunidade é criada fora do papel do estudante, que não pode publicar no catálogo.
async function save(owner: string, opportunity: string) {
  const result = await db.query<{ id: string }>(
    "insert into public.shelf_entries (user_id, opportunity_id) values ($1, $2) returning id",
    [owner, opportunity],
  );
  return result.rows[0]!.id;
}

const state = async (id: string) =>
  (await db.query("select status, stage from public.shelf_entries where id = $1", [id])).rows[0];
const setStatus = "update public.shelf_entries set status = $2 where id = $1";

describe("status da estante", () => {
  it("salvar começa como interesse e só vira troféu com resultado e ano", () =>
    rollback(db, async () => {
      const owner = await createUser(db, "18_mais");
      const opportunity = await createOpportunity(db, { slug: "status" });
      await actAs(db, owner);
      const entry = await save(owner, opportunity);
      expect(await state(entry)).toEqual({ status: "interesse", stage: "radar" });
      await db.query(setStatus, [entry, "inscrito"]);
      expect(await state(entry)).toEqual({ status: "inscrito", stage: "andamento" });
      await db.query(setStatus, [entry, "concluido"]);
      expect(await state(entry)).toEqual({ status: "concluido", stage: "andamento" });
      await db.query(
        "update public.shelf_entries set result = 'Bronze', year = 2026 where id = $1",
        [entry],
      );
      expect(await state(entry)).toEqual({ status: "concluido", stage: "conquistas" });
      await db.query(setStatus, [entry, "nao_participar"]);
      expect(await state(entry)).toEqual({ status: "nao_participar", stage: "radar" });
    }));

  it("o formato antigo continua funcionando", () =>
    rollback(db, async () => {
      const owner = await createUser(db, "18_mais");
      const opportunity = await createOpportunity(db, { slug: "antigo" });
      const { rows } = await db.query<{ id: string }>(
        `insert into public.shelf_entries (user_id, opportunity_id, stage, result, year)
         values ($1, $2, 'conquistas', 'Finalista', 2025) returning id`,
        [owner, opportunity],
      );
      expect(await state(rows[0]!.id)).toEqual({ status: "concluido", stage: "conquistas" });
      await db.query("update public.shelf_entries set stage = 'andamento' where id = $1", [
        rows[0]!.id,
      ]);
      expect(await state(rows[0]!.id)).toEqual({ status: "em_preparacao", stage: "andamento" });
    }));
});

describe("coleções", () => {
  const create =
    "insert into public.shelf_collections (user_id, name) values ($1, $2) returning id";
  const add = "insert into public.collection_entries values ($1, $2, $3)";

  it("um item cabe em várias coleções, e excluir a coleção mantém o item", () =>
    rollback(db, async () => {
      const owner = await createUser(db, "18_mais");
      const opportunity = await createOpportunity(db, { slug: "varias" });
      await actAs(db, owner);
      const entry = await save(owner, opportunity);
      const first = (await db.query(create, [owner, "Vestibulares 2027"])).rows[0].id;
      const second = (await db.query(create, [owner, "Bolsas"])).rows[0].id;
      await db.query(add, [first, entry, owner]);
      await db.query(add, [second, entry, owner]);
      expect(await errorOf(db, create, [owner, " bolsas "])).toMatch(/duplicate key/);
      await db.query("delete from public.shelf_collections where id = $1", [first]);
      expect((await db.query("select * from public.collection_entries")).rows).toHaveLength(1);
      expect((await db.query("select * from public.shelf_entries")).rows).toHaveLength(1);
    }));

  it("são privadas: outra conta e visitante não leem nem alteram", () =>
    rollback(db, async () => {
      const owner = await createUser(db, "18_mais");
      const other = await createUser(db, "18_mais");
      await db.query("update public.profiles set is_public = true where id = $1", [owner]);
      const opportunity = await createOpportunity(db, { slug: "privada" });
      await actAs(db, owner);
      const entry = await save(owner, opportunity);
      const mine = (await db.query(create, [owner, "Minha"])).rows[0].id;
      await actAs(db, other);
      expect((await db.query("select * from public.shelf_collections")).rows).toEqual([]);
      expect((await db.query("delete from public.shelf_collections")).rowCount).toBe(0);
      expect(await errorOf(db, create, [owner, "Intrusa"])).toMatch(/row-level security/);
      // Nem a própria coleção aceita o item de outra pessoa.
      const theirs = (await db.query(create, [other, "Outra"])).rows[0].id;
      expect(await errorOf(db, add, [theirs, entry, other])).toMatch(/foreign key/);
      expect(await errorOf(db, add, [mine, entry, owner])).toMatch(/row-level security/);
      await actAs(db, null);
      expect(await errorOf(db, "select * from public.shelf_collections")).toMatch(
        /permission denied/,
      );
    }));

  it("sem idade informada não cria, e há limite de 30", () =>
    rollback(db, async () => {
      const owner = await createUser(db, "18_mais");
      const noAge = await createUser(db, null);
      await actAs(db, noAge);
      expect(await errorOf(db, create, [noAge, "X"])).toMatch(/row-level security/);
      await actAs(db, owner);
      for (let i = 0; i < 30; i += 1) await db.query(create, [owner, `Coleção ${i}`]);
      expect(await errorOf(db, create, [owner, "A mais"])).toMatch(/limite_de_colecoes/);
    }));
});
