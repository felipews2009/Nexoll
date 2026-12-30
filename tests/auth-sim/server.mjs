// SIMULADOR SÓ PARA TESTES. Imita o mínimo do Supabase Auth e da API de dados,
// sobre um Postgres local com as migrações reais. Não é o Supabase: não prova
// envio de e-mail, o Google, limites de uso nem o comportamento do servidor real.
import { createServer } from "node:http";
import { createDatabase } from "./database.mjs";
import { handleAuth } from "./auth.mjs";
import { handleRest } from "./rest.mjs";

const port = Number(process.env.SIM_PORT ?? 54999);
const db = await createDatabase(process.env.DATABASE_URL);
const state = { codes: new Map(), passwords: new Map(), tokens: new Map(), outbox: new Map() };

async function readBody(request) {
  let text = "";
  for await (const chunk of request) text += chunk;
  return text ? JSON.parse(text) : {};
}

createServer(async (request, response) => {
  const url = new URL(request.url, `http://127.0.0.1:${port}`);
  const send = (status, body, headers = {}) => {
    response.writeHead(status, { "content-type": "application/json", ...headers });
    response.end(body === undefined ? "" : JSON.stringify(body));
  };
  try {
    if (url.pathname === "/health") return send(200, { ok: true });
    if (url.pathname === "/_sim/outbox") {
      return send(200, { link: state.outbox.get(url.searchParams.get("email")) ?? null });
    }
    const context = { request, url, send, db, state, body: await readBody(request) };
    if (url.pathname.startsWith("/auth/v1/")) return await handleAuth(context);
    if (url.pathname.startsWith("/rest/v1/")) return await handleRest(context);
    send(404, { message: "rota não simulada" });
  } catch (error) {
    console.error(error);
    send(500, { message: "erro no simulador" });
  }
}).listen(port, "127.0.0.1");
