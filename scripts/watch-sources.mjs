// Vigia semanal das fontes oficiais. Não altera o catálogo: só avisa numa issue do GitHub.
// Ambiente: SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY (públicas), GITHUB_TOKEN e GITHUB_REPOSITORY.
// Sem GITHUB_TOKEN, apenas imprime o relatório.
import { createHash } from "node:crypto";
import { catalogNotes, compare, datesIn } from "./watch-lib.mjs";

const { SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, GITHUB_TOKEN, GITHUB_REPOSITORY } = process.env;
const title = "Vigia das fontes";
const marker = /<!-- estado:([A-Za-z0-9+/=]*) -->/;
const browser = {
  "user-agent":
    "Mozilla/5.0 (compatible; NexollVigia/1.0; +https://github.com/felipews2009/Nexoll)",
  accept: "text/html,application/pdf;q=0.9,*/*;q=0.8",
  "accept-language": "pt-BR",
};

async function table(path) {
  const response = await fetch(`${SUPABASE_URL}/rest/v1/${path}`, {
    headers: { apikey: SUPABASE_PUBLISHABLE_KEY },
  });
  if (!response.ok) throw new Error(`Catálogo indisponível (${response.status})`);
  return response.json();
}

async function visit(url) {
  try {
    const response = await fetch(url, { headers: browser, signal: AbortSignal.timeout(25_000) });
    if (response.status === 404 || response.status === 410) {
      return { status: "sumiu", detail: `erro ${response.status}` };
    }
    if (!response.ok) return { status: "erro", detail: `erro ${response.status}` };
    const bytes = Buffer.from(await response.arrayBuffer());
    if (bytes.length > 8_000_000) return { status: "ok" };
    if ((response.headers.get("content-type") ?? "").includes("pdf")) {
      return { status: "ok", file: createHash("sha256").update(bytes).digest("hex").slice(0, 16) };
    }
    const latin = /charset=(iso-8859-1|windows-1252)/i.test(
      response.headers.get("content-type") ?? "",
    );
    return {
      status: "ok",
      dates: datesIn(new TextDecoder(latin ? "latin1" : "utf-8").decode(bytes)),
    };
  } catch (error) {
    return {
      status: "erro",
      detail: error.name === "TimeoutError" ? "demorou demais" : "falha de conexão",
    };
  }
}

async function github(path, options = {}) {
  const response = await fetch(`https://api.github.com/repos/${GITHUB_REPOSITORY}${path}`, {
    ...options,
    headers: { authorization: `Bearer ${GITHUB_TOKEN}`, accept: "application/vnd.github+json" },
  });
  if (!response.ok) throw new Error(`GitHub respondeu ${response.status} em ${path}`);
  return response.json();
}

/** A issue criada pelo próprio robô guarda o que foi visto na última visita. */
async function findIssue() {
  if (!GITHUB_TOKEN) return null;
  const found = await github("/issues?state=all&creator=github-actions%5Bbot%5D&per_page=100");
  return found.find((issue) => issue.title === title) ?? null;
}

const safe = (text) => text.replace(/[@<>[\]`]/g, " ");

async function main() {
  const today = new Intl.DateTimeFormat("en-CA", { timeZone: "America/Sao_Paulo" }).format(
    new Date(),
  );
  const [opportunities, editions] = await Promise.all([
    table("opportunities?select=id,slug,title,official_url&published=eq.true&order=title"),
    table(
      "opportunity_editions?select=opportunity_id,year,source_url,registration_deadline,continuous_enrollment,verified_at&published=eq.true&order=year.desc",
    ),
  ]);
  const issue = await findIssue();
  const saved = marker.exec(issue?.body ?? "")?.[1];
  const before = saved ? JSON.parse(Buffer.from(saved, "base64").toString()) : {};

  const latest = new Map();
  for (const edition of editions) {
    if (!latest.has(edition.opportunity_id)) latest.set(edition.opportunity_id, edition);
  }
  const urls = new Set();
  for (const item of opportunities) {
    item.links = [item.official_url, latest.get(item.id)?.source_url].filter(
      (url, index, all) => /^https?:\/\//.test(url ?? "") && all.indexOf(url) === index,
    );
    item.links.forEach((url) => urls.add(url));
  }

  const after = {};
  const notes = new Map();
  const manual = [];
  const queue = [...urls];
  let reached = 0;
  await Promise.all(
    Array.from({ length: 6 }, async () => {
      for (let url = queue.pop(); url; url = queue.pop()) {
        const result = await visit(url);
        if (result.status === "ok") reached += 1;
        const { state, note, manual: blocked } = compare(before[url], result);
        if (blocked) manual.push(url);
        after[url] = state;
        notes.set(url, note);
      }
    }),
  );

  const lines = [];
  // Sem edição é o estado conhecido de várias: vira uma contagem, não uma lista toda semana.
  const undated = opportunities.filter((item) => !latest.has(item.id)).length;
  for (const item of opportunities) {
    const found = [
      ...(latest.has(item.id) ? catalogNotes(latest.get(item.id), today) : []),
      ...item.links.flatMap((url) => (notes.get(url) ? [`${notes.get(url)} — ${url}`] : [])),
    ];
    if (found.length) {
      lines.push(`- **${safe(item.title)}**\n${found.map((note) => `  - ${note}`).join("\n")}`);
    }
  }
  const summary = `Visita de ${today}: ${opportunities.length} oportunidades, ${reached} de ${urls.size} links abertos, ${lines.length} para conferir. Ainda sem datas cadastradas: ${undated}.`;
  const report = lines.length ? `${summary}\n\n${lines.join("\n")}` : `${summary} Nada a fazer.`;
  const byHand = manual.length
    ? `**Confira à mão de vez em quando** (o robô não consegue abrir):\n${manual
        .sort()
        .map((url) => `- ${url}`)
        .join("\n")}\n\n`
    : "";
  console.log(report);
  console.log(byHand);
  if (!GITHUB_TOKEN) return;

  const state = Buffer.from(JSON.stringify(after)).toString("base64");
  const body = `Relatório automático das fontes oficiais. O catálogo não é alterado: confira e edite na aba Admin do site.\n\n${summary}\nO relatório de cada semana vem nos comentários abaixo.\n\n${byHand}<!-- estado:${state} -->`;
  const target =
    issue ?? (await github("/issues", { method: "POST", body: JSON.stringify({ title, body }) }));
  await github(`/issues/${target.number}`, {
    method: "PATCH",
    body: JSON.stringify({ body, state: "open" }),
  });
  if (lines.length) {
    const owner = GITHUB_REPOSITORY.split("/")[0];
    await github(`/issues/${target.number}/comments`, {
      method: "POST",
      body: JSON.stringify({ body: `@${owner}\n\n${report}`.slice(0, 65_000) }),
    });
  }
  // Se nada abriu, o problema é do vigia: a execução falha para o GitHub avisar.
  if (urls.size && !reached) throw new Error("Nenhum link pôde ser aberto.");
}

await main();
