/** CSV com aspas. Aceita vírgula ou ponto e vírgula, conforme a primeira linha. */
export function parseCsv(text: string): string[][] {
  const clean = text.replace(/^\uFEFF/, "");
  const header = clean.split("\n", 1)[0] ?? "";
  const separator = header.split(";").length > header.split(",").length ? ";" : ",";
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = "";
  let quoted = false;
  for (let i = 0; i < clean.length; i += 1) {
    const char = clean.charAt(i);
    if (quoted) {
      if (char === '"' && clean[i + 1] === '"') {
        cell += '"';
        i += 1;
      } else if (char === '"') quoted = false;
      else cell += char;
    } else if (char === '"') quoted = true;
    else if (char === separator) {
      row.push(cell);
      cell = "";
    } else if (char === "\n") {
      row.push(cell.replace(/\r$/, ""));
      rows.push(row);
      row = [];
      cell = "";
    } else cell += char;
  }
  if (quoted) throw new Error("Há aspas sem fechar no arquivo.");
  if (cell || row.length) rows.push([...row, cell.replace(/\r$/, "")]);
  return rows.filter((cells) => cells.some((value) => value.trim()));
}

const lists = ["areas", "tags", "states", "levels", "requirements"];
const booleans = ["published", "continuous"];
const top = [
  "slug",
  "title",
  "acronym",
  "organizer",
  "category",
  "areas",
  "summary",
  "description",
  "officialUrl",
  "tags",
  "published",
];
export const csvColumns = [
  ...top,
  "year",
  "sourceUrl",
  "editalUrl",
  "modality",
  "scope",
  "states",
  "levels",
  "ageMin",
  "ageMax",
  "schoolType",
  "enrolledBy",
  "requirements",
  "feeType",
  "feeAmount",
  "opens",
  "deadline",
  "examStart",
  "examEnd",
  "results",
  "continuous",
  "verifiedAt",
];

/** Monta o registro a partir de campos planos (CSV e formulário). Listas usam ";". */
export function fromFlat(flat: Record<string, string>) {
  const record: Record<string, unknown> = {};
  const edition: Record<string, unknown> = {};
  for (const [key, raw] of Object.entries(flat)) {
    const value = raw.trim();
    const target = top.includes(key) ? record : edition;
    if (lists.includes(key)) {
      target[key] = value
        .split(/[;\n]/)
        .map((item) => item.trim())
        .filter(Boolean);
    } else if (booleans.includes(key)) {
      target[key] = ["true", "sim", "1", "on"].includes(value.toLowerCase());
    } else if (value) target[key] = value;
  }
  record["edition"] = edition["year"] ? edition : null;
  return record;
}

export function parseImport(format: "json" | "csv", text: string): unknown[] {
  if (format === "json") {
    const data: unknown = JSON.parse(text);
    if (!Array.isArray(data)) throw new Error("O JSON precisa ser uma lista de registros.");
    return data;
  }
  const [header, ...rows] = parseCsv(text);
  if (!header) return [];
  const names = header.map((name) => name.trim());
  const unknown = names.filter((name) => !csvColumns.includes(name));
  if (unknown.length) throw new Error(`Colunas desconhecidas: ${unknown.join(", ")}.`);
  return rows.map((cells) =>
    fromFlat(Object.fromEntries(names.map((name, i) => [name, cells[i] ?? ""]))),
  );
}
