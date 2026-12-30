import { createHash, randomUUID } from "node:crypto";

const encode = (value) => Buffer.from(JSON.stringify(value)).toString("base64url");

function userJson(row) {
  return {
    id: row.id,
    email: row.email,
    aud: "authenticated",
    role: "authenticated",
    app_metadata: {},
    user_metadata: row.raw_user_meta_data,
    created_at: new Date().toISOString(),
  };
}

function session(state, row) {
  const expires = Math.floor(Date.now() / 1000) + 3600;
  const access = `${encode({ alg: "HS256" })}.${encode({ sub: row.id, exp: expires, jti: randomUUID() })}.teste`;
  const refresh = randomUUID();
  state.tokens.set(access, row.id);
  state.tokens.set(refresh, row.id);
  return {
    access_token: access,
    refresh_token: refresh,
    token_type: "bearer",
    expires_in: 3600,
    expires_at: expires,
    user: userJson(row),
  };
}

const byEmail = async (db, email) =>
  (await db.query("select * from auth.users where email = $1", [email])).rows[0];
const byId = async (db, id) =>
  (await db.query("select * from auth.users where id = $1", [id])).rows[0];

async function createUser(db, email, meta, confirmed) {
  const result = await db.query(
    `insert into auth.users (email, raw_user_meta_data, email_confirmed_at)
     values ($1, $2, $3) returning *`,
    [email, meta, confirmed ? new Date() : null],
  );
  return result.rows[0];
}

/** Guarda um código PKCE de uso único e devolve o endereço de volta. */
function codeLink(state, userId, redirectTo, challenge) {
  const code = randomUUID();
  state.codes.set(code, { userId, challenge });
  const link = new URL(redirectTo);
  link.searchParams.set("code", code);
  return link.toString();
}

const invalid = (send, code = "invalid_credentials") =>
  send(400, { error_code: code, code, msg: code }, { "x-supabase-api-version": "2024-01-01" });

export async function handleAuth({ request, url, send, db, state, body }) {
  const path = url.pathname.replace("/auth/v1/", "");
  const bearer = (request.headers.authorization ?? "").replace("Bearer ", "");
  const userId = state.tokens.get(bearer);
  const redirectTo = url.searchParams.get("redirect_to");

  if (path === "signup") {
    let row = await byEmail(db, body.email);
    if (!row) {
      row = await createUser(db, body.email, body.data ?? {}, false);
      state.passwords.set(row.id, body.password);
      state.outbox.set(body.email, codeLink(state, row.id, redirectTo, body.code_challenge));
    }
    return send(200, userJson(row));
  }

  if (path === "token") {
    const grant = url.searchParams.get("grant_type");
    if (grant === "password") {
      const row = await byEmail(db, body.email);
      if (!row || state.passwords.get(row.id) !== body.password) return invalid(send);
      if (!row.email_confirmed_at) return invalid(send, "email_not_confirmed");
      return send(200, session(state, row));
    }
    if (grant === "pkce") {
      const entry = state.codes.get(body.auth_code);
      const hashed = createHash("sha256")
        .update(body.code_verifier ?? "")
        .digest("base64url");
      if (!entry || entry.challenge !== hashed) return invalid(send, "bad_code_verifier");
      state.codes.delete(body.auth_code);
      await db.query("update auth.users set email_confirmed_at = now() where id = $1", [
        entry.userId,
      ]);
      return send(200, session(state, await byId(db, entry.userId)));
    }
    const owner = state.tokens.get(body.refresh_token);
    const row = owner && (await byId(db, owner));
    return row ? send(200, session(state, row)) : invalid(send, "refresh_token_not_found");
  }

  if (path === "authorize") {
    const email = "google@teste.local";
    const row =
      (await byEmail(db, email)) ??
      (await createUser(db, email, { full_name: "Pessoa do Google" }, true));
    const location = codeLink(state, row.id, redirectTo, url.searchParams.get("code_challenge"));
    return send(302, undefined, { location });
  }

  if (path === "recover") {
    const row = await byEmail(db, body.email);
    if (row) state.outbox.set(body.email, codeLink(state, row.id, redirectTo, body.code_challenge));
    return send(200, {});
  }

  const row = userId && (await byId(db, userId));
  if (!row) return send(401, { error_code: "bad_jwt", msg: "sessão inválida" });
  if (path === "logout") {
    state.tokens.delete(bearer);
    return send(204);
  }
  if (path === "user") {
    if (request.method === "PUT") {
      if (state.passwords.get(row.id) === body.password) return invalid(send, "same_password");
      state.passwords.set(row.id, body.password);
    }
    return send(200, userJson(row));
  }
  send(404, { msg: "rota não simulada" });
}
