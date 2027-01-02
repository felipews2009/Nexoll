const identifier = /^[a-z_]+$/;

function safe(name) {
  if (!identifier.test(name)) throw new Error(`identificador não simulado: ${name}`);
  return name;
}

function filters(url, params) {
  const parts = [];
  for (const [key, value] of url.searchParams) {
    if (["select", "order", "limit", "offset", "on_conflict"].includes(key)) continue;
    const list = /^in\.\((.*)\)$/.exec(value);
    if (list) {
      params.push(list[1] ? list[1].split(",").map((item) => item.replace(/^"|"$/g, "")) : []);
      parts.push(`${safe(key)}::text = any($${params.length})`);
      continue;
    }
    const [, operator, operand] = /^(eq|neq|gte)\.(.*)$/.exec(value) ?? [];
    if (!operator) {
      if (key === "on_conflict") continue;
      throw new Error(`filtro não simulado: ${value}`);
    }
    params.push(operand);
    const sql = { eq: "=", neq: "<>", gte: ">=" }[operator];
    parts.push(`${safe(key)} ${sql} $${params.length}`);
  }
  return parts.length ? ` where ${parts.join(" and ")}` : "";
}

export async function handleRest({ request, url, send, db, state, body }) {
  const path = url.pathname.replace("/rest/v1/", "");
  const bearer = (request.headers.authorization ?? "").replace("Bearer ", "");
  const userId = state.tokens.get(bearer) ?? null;
  const run = (sql, params) => db.asUser(userId, sql, params);

  try {
    if (path.startsWith("rpc/")) {
      const name = safe(path.slice(4));
      if (name === "my_profile") {
        const { rows } = await run("select to_jsonb(f) as row from public.my_profile() f");
        return send(200, rows[0].row);
      }
      if (name === "delete_my_account") {
        await run("select public.delete_my_account()");
        return send(204);
      }
      if (name === "search_catalog") {
        const entries = Object.entries(body);
        const args = entries.map(([key], i) => `${safe(key)} => $${i + 1}`).join(", ");
        const { rows } = await run(
          `select to_jsonb(s.item) as item, s.total_count from public.search_catalog(${args}) s`,
          entries.map(([, value]) => value),
        );
        return send(200, rows);
      }
      if (name === "applause_counts") {
        const { rows } = await run("select * from public.applause_counts($1)", [body.p_entries]);
        return send(200, rows);
      }
      if (name === "post_reaction_counts") {
        const { rows } = await run("select * from public.post_reaction_counts($1)", [body.p_posts]);
        return send(200, rows);
      }
      if (name === "can_participate") {
        const { rows } = await run("select public.can_participate() as out");
        return send(200, rows[0].out);
      }
      if (name === "admin_list_users") {
        const { rows } = await run("select * from public.admin_list_users($1, $2)", [
          body.p_query,
          body.p_page,
        ]);
        return send(200, rows);
      }
      if (name === "admin_set_moderator") {
        await run("select public.admin_set_moderator($1, $2)", [body.p_user, body.p_on]);
        return send(204);
      }
      if (name === "admin_set_suspension") {
        await run("select public.admin_set_suspension($1, $2, $3)", [
          body.p_user,
          body.p_on,
          body.p_reason,
        ]);
        return send(204);
      }
      if (name === "moderate_content") {
        await run("select public.moderate_content($1, $2, $3, $4, $5)", [
          body.p_kind,
          body.p_id,
          body.p_action,
          body.p_reason,
          body.p_seen,
        ]);
        return send(204);
      }
      if (name === "appeal_moderation") {
        await run("select public.appeal_moderation($1, $2)", [body.log_id, body.message]);
        return send(204);
      }
      if (name === "admin_upsert_opportunity" || name === "admin_import") {
        const { rows } = await run(`select public.${name}($1::jsonb) as out`, [
          JSON.stringify(body.p),
        ]);
        return send(200, rows[0].out);
      }
      return send(404, { message: "função não simulada" });
    }

    const table = safe(path);
    const params = [];
    if (request.method === "GET") {
      const columns = (url.searchParams.get("select") ?? "*")
        .split(",")
        .map((column) => (column === "*" ? "*" : safe(column.trim())))
        .join(", ");
      const where = filters(url, params);
      const order = url.searchParams.get("order");
      const [column, direction] = (order ?? "").split(".");
      const sort = order
        ? ` order by ${safe(column)} ${direction === "desc" ? "desc" : "asc"}`
        : "";
      const skip = Number.parseInt(url.searchParams.get("offset") ?? "0", 10);
      const limit = url.searchParams.get("limit");
      const top = `${limit ? ` limit ${Number.parseInt(limit, 10)}` : ""} offset ${skip}`;
      // O PostgREST devolve arrays em JSON; o to_jsonb imita isso.
      const { rows } = await run(
        `select to_jsonb(t) as row from (select ${columns} from public.${table}${where}${sort}${top}) t`,
        params,
      );
      const headers = {};
      if ((request.headers.prefer ?? "").includes("count=exact")) {
        const total = await run(`select count(*)::int as n from public.${table}${where}`, params);
        headers["content-range"] = `0-${Math.max(rows.length - 1, 0)}/${total.rows[0].n}`;
      }
      return send(
        200,
        rows.map((item) => item.row),
        headers,
      );
    }
    if (request.method === "PATCH") {
      const sets = Object.entries(body).map(([column, value]) => {
        params.push(value);
        return `${safe(column)} = $${params.length}`;
      });
      await run(`update public.${table} set ${sets.join(", ")}${filters(url, params)}`, params);
      return send(204);
    }
    if (request.method === "POST") {
      const rows = Array.isArray(body) ? body : [body];
      const returning = url.searchParams.get("select");
      const created = [];
      for (const row of rows) {
        const entries = Object.entries(row);
        // "Criar ou atualizar" (upsert) pela coluna informada.
        const key = url.searchParams.get("on_conflict");
        const merge = (request.headers.prefer ?? "").includes("merge-duplicates") && key;
        const result = await run(
          `insert into public.${table} (${entries.map(([c]) => safe(c)).join(", ")})
           values (${entries.map((_, i) => `$${i + 1}`).join(", ")})
           ${merge ? `on conflict (${safe(key)}) do update set ${entries.map(([c]) => `${safe(c)} = excluded.${safe(c)}`).join(", ")}` : ""}
           ${returning ? `returning ${returning.split(",").map(safe).join(", ")}` : ""}`,
          entries.map(([, value]) => value),
        );
        created.push(...result.rows);
      }
      return returning ? send(201, created) : send(201);
    }
    if (request.method === "DELETE") {
      await run(`delete from public.${table}${filters(url, params)}`, params);
      return send(204);
    }
    send(405, { message: "método não simulado" });
  } catch (error) {
    console.error(error.message);
    send(error.code === "23505" ? 409 : 400, { code: error.code, message: error.message });
  }
}
