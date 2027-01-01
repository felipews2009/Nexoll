// Gera src/lib/database.types.ts a partir de um banco com as migrações aplicadas.
// Uso: DATABASE_URL=postgres://.../nexoll_test npm run db:types (depois de npm run test:db)
import { writeFileSync } from "node:fs";
import { pathToFileURL } from "node:url";
import pg from "pg";
import { format, resolveConfig } from "prettier";

const scalar = {
  uuid: "string",
  text: "string",
  bpchar: "string",
  date: "string",
  timestamptz: "string",
  interval: "string",
  regdictionary: "string",
  int2: "number",
  int4: "number",
  int8: "number",
  numeric: "number",
  float4: "number",
  bool: "boolean",
  jsonb: "Json",
  json: "Json",
  tsvector: "unknown",
};

export async function generateTypes(connectionString) {
  const db = new pg.Client({ connectionString });
  await db.connect();
  const rows = async (sql) => (await db.query(sql)).rows;

  const types = new Map(
    (
      await rows(`select t.oid::int as oid, t.typname, t.typtype, t.typelem::int as elem,
                        t.typcategory, c.relname
                 from pg_type t left join pg_class c on c.oid = t.typrelid`)
    ).map((t) => [t.oid, t]),
  );
  const tsType = (oid) => {
    const type = types.get(oid);
    if (type.typcategory === "A") return `${tsType(type.elem)}[]`;
    if (type.typtype === "e") return `Database["public"]["Enums"]["${type.typname}"]`;
    if (type.typtype === "c") return `Database["public"]["Views"]["${type.relname}"]["Row"]`;
    const mapped = scalar[type.typname];
    if (!mapped) throw new Error(`Tipo sem mapeamento: ${type.typname}`);
    return mapped;
  };

  const enums = await rows(`select t.typname as name,
      array_agg(e.enumlabel::text order by e.enumsortorder) as labels
    from pg_type t join pg_enum e on e.enumtypid = t.oid
    where t.typnamespace = 'public'::regnamespace group by t.typname order by t.typname`);
  const columns = await rows(`select c.relname, c.relkind, a.attname, a.atttypid::int as type,
      a.attnotnull, a.atthasdef
    from pg_class c join pg_attribute a on a.attrelid = c.oid
    where c.relnamespace = 'public'::regnamespace and c.relkind in ('r', 'v')
      and a.attnum > 0 and not a.attisdropped order by c.relname, a.attnum`);
  const keys = await rows(`select c.conname, r.relname, f.relname as target,
      array(select a.attname::text from unnest(c.conkey) with ordinality k(n, i)
            join pg_attribute a on a.attrelid = c.conrelid and a.attnum = k.n order by k.i) as cols,
      array(select a.attname::text from unnest(c.confkey) with ordinality k(n, i)
            join pg_attribute a on a.attrelid = c.confrelid and a.attnum = k.n order by k.i) as refs
    from pg_constraint c join pg_class r on r.oid = c.conrelid join pg_class f on f.oid = c.confrelid
    where c.contype = 'f' and r.relnamespace = 'public'::regnamespace
      and f.relnamespace = 'public'::regnamespace order by r.relname, c.conname`);
  // Somente funções que o app pode chamar por RPC.
  const functions = await rows(`select p.proname, p.pronargs, p.pronargdefaults, p.proretset,
      p.prorettype::int as returns, p.proargnames as names, p.proargmodes::text[] as modes,
      coalesce(p.proallargtypes::int[], string_to_array(p.proargtypes::text, ' ')::int[]) as args
    from pg_proc p where p.pronamespace = 'public'::regnamespace
      and p.proname in ('search_catalog', 'applause_counts', 'post_reaction_counts', 'moderate_content', 'keep_as_evidence', 'has_age', 'admin_upsert_opportunity', 'admin_import', 'my_profile', 'appeal_moderation', 'delete_my_account', 'can_participate', 'admin_list_users', 'admin_set_moderator', 'admin_set_suspension',
                        'has_role') order by p.proname`);
  await db.end();

  const object = (lines) => (lines.length ? `{ ${lines.join("; ")} }` : "Record<never, never>");
  const relations = (kind) => {
    const names = [...new Set(columns.filter((c) => c.relkind === kind).map((c) => c.relname))];
    return names.map((name) => {
      const own = columns.filter((c) => c.relname === name);
      const nullable = (c) => (kind === "v" || !c.attnotnull ? " | null" : "");
      const row = own.map((c) => `${c.attname}: ${tsType(c.type)}${nullable(c)}`);
      const relationships = keys
        .filter((k) => k.relname === name)
        .map(
          (k) => `{ foreignKeyName: "${k.conname}"; columns: ${JSON.stringify(k.cols)};
          isOneToOne: false; referencedRelation: "${k.target}";
          referencedColumns: ${JSON.stringify(k.refs)} }`,
        );
      const parts = [`Row: ${object(row)}`, `Relationships: [${relationships.join(", ")}]`];
      if (kind === "r") {
        const insert = own.map((c) => {
          const optional = !c.attnotnull || c.atthasdef ? "?" : "";
          return `${c.attname}${optional}: ${tsType(c.type)}${nullable(c)}`;
        });
        const update = own.map((c) => `${c.attname}?: ${tsType(c.type)}${nullable(c)}`);
        parts.push(`Insert: ${object(insert)}`, `Update: ${object(update)}`);
      }
      return `${name}: { ${parts.join("; ")} }`;
    });
  };

  const rpc = functions.map((f) => {
    const all = f.args.filter((oid) => Number.isInteger(oid));
    const mode = (i) => f.modes?.[i] ?? "i";
    const inputs = all.map((oid, i) => ({ oid, i })).filter(({ i }) => mode(i) === "i");
    const outputs = all.map((oid, i) => ({ oid, i })).filter(({ i }) => mode(i) === "t");
    const args = inputs.map(({ oid, i }, index) => {
      const optional = index >= f.pronargs - f.pronargdefaults ? "?" : "";
      return `${f.names[i]}${optional}: ${tsType(oid)}`;
    });
    let returns = outputs.length
      ? object(outputs.map(({ oid, i }) => `${f.names[i]}: ${tsType(oid)}`))
      : types.get(f.returns).relname === "profiles"
        ? 'Database["public"]["Tables"]["profiles"]["Row"]'
        : types.get(f.returns).typname === "void"
          ? "undefined"
          : tsType(f.returns);
    if (f.proretset) returns += "[]";
    const argsType = args.length ? object(args) : "Record<PropertyKey, never>";
    return `${f.proname}: { Args: ${argsType}; Returns: ${returns} }`;
  });

  const source = `// Arquivo gerado por scripts/gen-types.mjs. Não edite à mão.
export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

export type Database = {
  public: {
    Tables: ${object(relations("r"))};
    Views: ${object(relations("v"))};
    Functions: ${object(rpc)};
    Enums: ${object(enums.map((e) => `${e.name}: ${e.labels.map((l) => JSON.stringify(l)).join(" | ")}`))};
    CompositeTypes: Record<never, never>;
  };
};
`;
  const options = await resolveConfig("src/lib/database.types.ts");
  return format(source, { ...options, parser: "typescript" });
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  const url = process.env["DATABASE_URL"];
  if (!url) throw new Error("Defina DATABASE_URL apontando para o banco nexoll_test.");
  writeFileSync("src/lib/database.types.ts", await generateTypes(url));
  console.log("src/lib/database.types.ts atualizado.");
}
