import type { Client } from "pg";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { actAs, connect, createUser, errorOf, rollback } from "./helpers";

let db: Client;
beforeAll(async () => {
  db = await connect();
});
afterAll(() => db.end());

const post = `insert into public.posts (author_id, type, title, body)
              values ($1, 'dica', 'Dica de estudo', $2) returning id, status, held_reason`;

async function send(author: string, body: string) {
  await actAs(db, author);
  const result = await db.query<{ id: string; status: string; held_reason: string | null }>(post, [
    author,
    body,
  ]);
  return result.rows[0]!;
}

const statusOf = async (id: string) => {
  await db.query("reset role");
  const result = await db.query<{ status: string }>(
    "select status from public.posts where id = $1",
    [id],
  );
  return result.rows[0]?.status;
};

describe("filtro automático", () => {
  it.each([
    "Revise provas antigas da OBMEP antes de 18/03/2027.",
    "Estudei 2 horas por dia e passei para a 2ª fase, kkkkkk!!!",
    "O edital de 2026-2027 saiu; a taxa é de R$ 210,00.",
    "Alguém sabe se a inscrição da Fuvest para pessoas de escola pública tem isenção?",
    "Transcrevi as fórmulas de física em fichas e ajudou muito.",
  ])("publica na hora: %s", (body) =>
    rollback(db, async () => {
      const author = await createUser(db, "18_mais");
      expect(await send(author, body)).toMatchObject({ status: "publicado", held_reason: null });
    }),
  );

  it.each([
    ["seu idiota", "ofensa ou palavrão"],
    ["Vídeo PORNÔ grátis", "conteúdo adulto"],
    ["vou te matar na saída", "violência ou risco"],
    ["vendo gabarito da prova", "venda, golpe ou propaganda"],
    ["entre em www.exemplo.com agora", "link"],
    ["me liga: (31) 99999-1234", "telefone ou documento"],
    ["me chama no zap", "contato fora do site"],
    ["fale com @fulano_123", "contato fora do site"],
    ["asdasdasdasdasd", "texto sem sentido"],
    ["aaaaaaaaaa", "texto sem sentido"],
    ["!!! ???", "texto sem sentido"],
  ])("segura para análise: %s", (body, reason) =>
    rollback(db, async () => {
      const author = await createUser(db, "18_mais");
      expect(await send(author, body)).toMatchObject({ status: "pendente", held_reason: reason });
    }),
  );

  it("edição também passa pelo filtro e não devolve o que já foi removido", () =>
    rollback(db, async () => {
      const author = await createUser(db, "18_mais");
      const { id } = await send(author, "Texto tranquilo sobre estudo.");
      const edit = "update public.posts set body = $2 where id = $1";
      await db.query(edit, [id, "seu idiota"]);
      expect(await statusOf(id)).toBe("pendente");
      await db.query("update public.posts set status = 'oculto' where id = $1", [id]);
      await actAs(db, author);
      await db.query(edit, [id, "Texto tranquilo de novo."]);
      expect(await statusOf(id)).toBe("pendente");
    }));

  it("duas denúncias devolvem a publicação para a fila", () =>
    rollback(db, async () => {
      const author = await createUser(db, "18_mais");
      const { id } = await send(author, "Texto tranquilo sobre estudo.");
      const report =
        "insert into public.reports (reporter_id, post_id, reason) values ($1,$2,'x y')";
      for (const expected of ["publicado", "pendente"]) {
        await db.query("reset role");
        const reporter = await createUser(db, "18_mais");
        await actAs(db, reporter);
        await db.query(report, [reporter, id]);
        expect(await statusOf(id)).toBe(expected);
      }
    }));
});

describe("administração", () => {
  it("só admin lista pessoas, suspende e nomeia moderação", () =>
    rollback(db, async () => {
      const admin = await createUser(db, "18_mais");
      const student = await createUser(db, "18_mais");
      await db.query("insert into public.user_roles values ($1, 'admin')", [admin]);
      await actAs(db, student);
      for (const sql of [
        "select * from public.admin_list_users()",
        "select public.admin_set_moderator(auth.uid(), true)",
        "select public.admin_set_suspension(auth.uid(), false, '')",
      ]) {
        expect(await errorOf(db, sql)).toMatch(/sem_permissao/);
      }
      expect(await errorOf(db, "select * from public.suspensions")).toMatch(/permission denied/);

      await actAs(db, admin);
      expect((await db.query("select * from public.admin_list_users()")).rowCount).toBe(2);
      const suspend = "select public.admin_set_suspension($1, true, 'Spam repetido')";
      expect(await errorOf(db, suspend, [admin])).toMatch(/admin_protegido/);
      await db.query(suspend, [student]);
      await actAs(db, student);
      expect(await errorOf(db, post, [student, "Texto normal."])).toMatch(/row-level security/);

      await actAs(db, admin);
      await db.query("select public.admin_set_suspension($1, false, '')", [student]);
      await db.query("select public.admin_set_moderator($1, true)", [student]);
      expect((await send(student, "Texto normal.")).status).toBe("publicado");
    }));
});
