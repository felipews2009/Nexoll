import { Client } from "pg";
import { inject } from "vitest";

export async function connect() {
  const client = new Client({ connectionString: inject("databaseUrl") });
  await client.connect();
  return client;
}

/** Cada teste roda em uma transação desfeita ao final. */
export async function rollback(client: Client, run: () => Promise<void>) {
  await client.query("begin");
  try {
    await run();
  } finally {
    await client.query("rollback");
  }
}

export async function createUser(client: Client, age: string | null) {
  const meta = age ? { age_range: age } : {};
  const result = await client.query<{ id: string }>(
    "insert into auth.users (raw_user_meta_data) values ($1) returning id",
    [meta],
  );
  return result.rows[0]!.id;
}

export async function actAs(client: Client, userId: string | null) {
  await client.query("reset role");
  await client.query("select set_config('request.jwt.claim.sub', $1, true)", [userId ?? ""]);
  await client.query(userId ? "set local role authenticated" : "set local role anon");
}

/** Executa algo que deve falhar sem abortar a transação do teste. */
export async function errorOf(client: Client, sql: string, params: unknown[] = []) {
  await client.query("savepoint attempt");
  try {
    await client.query(sql, params);
    await client.query("release savepoint attempt");
    return null;
  } catch (error) {
    await client.query("rollback to savepoint attempt");
    return error instanceof Error ? error.message : String(error);
  }
}

type Edition = Partial<{
  opens: string | null;
  deadline: string | null;
  continuous: boolean;
  states: string[];
  scope: string;
  modality: string;
  levels: string[];
  fee: string;
  year: number;
  published: boolean;
}>;

export async function createOpportunity(
  client: Client,
  data: {
    slug: string;
    title?: string;
    category?: string;
    areas?: string[];
    published?: boolean;
    edition?: Edition | null;
  },
) {
  const result = await client.query<{ id: string }>(
    `insert into public.opportunities
       (slug, title, organizer, category, summary, official_url, published)
     values ($1, $2, 'Organizador de teste', $3, 'Resumo', 'https://example.org', $4)
     returning id`,
    [
      data.slug,
      data.title ?? `Título ${data.slug}`,
      data.category ?? "Vestibulares",
      data.published ?? true,
    ],
  );
  const id = result.rows[0]!.id;
  for (const area of data.areas ?? ["Exatas"]) {
    await client.query("insert into public.opportunity_areas values ($1, $2)", [id, area]);
  }
  if (data.edition !== null) await createEdition(client, id, data.edition ?? {});
  return id;
}

export async function createEdition(client: Client, opportunityId: string, edition: Edition) {
  const result = await client.query<{ id: string }>(
    `insert into public.opportunity_editions
       (opportunity_id, year, registration_opens_at, registration_deadline,
        continuous_enrollment, states, scope, modality, levels, fee_type, source_url, published)
     values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,'https://example.org/edital',$11) returning id`,
    [
      opportunityId,
      edition.year ?? 2027,
      edition.opens ?? null,
      edition.deadline ?? null,
      edition.continuous ?? false,
      edition.states ?? [],
      edition.scope ?? "nacional",
      edition.modality ?? "a_confirmar",
      edition.levels ?? [],
      edition.fee ?? "a_confirmar",
      edition.published ?? true,
    ],
  );
  return result.rows[0]!.id;
}
