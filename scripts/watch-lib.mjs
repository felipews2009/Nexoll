// Regras do vigia das fontes. Funções puras, sem rede.

const months =
  "janeiro|fevereiro|marco|abril|maio|junho|julho|agosto|setembro|outubro|novembro|dezembro";
const datePattern = new RegExp(
  `\\b\\d{1,2}[/.]\\d{1,2}[/.]20\\d{2}\\b|\\b\\d{1,2}\\s*(?:º|o)?\\s+de\\s+(?:${months})(?:\\s+de\\s+20\\d{2})?`,
  "g",
);

/** Só as datas do texto visível: contadores e menus não geram alarme. */
export function datesIn(html) {
  const text = html
    .replace(/<(script|style|noscript)\b[\s\S]*?<\/\1>/gi, " ")
    .replace(/<[^>]*>/g, " ")
    .replace(/&nbsp;/gi, " ")
    .replace(/&ccedil;/gi, "c")
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase();
  const found = (text.match(datePattern) ?? []).map((date) => date.replace(/\s+/g, " "));
  return [...new Set(found)].sort().slice(0, 60);
}

const opened = (state) => state?.dates !== undefined || state?.file !== undefined;

/**
 * Compara a visita de hoje com a anterior.
 * previous: { dates?, failures?, file? } | undefined
 * visit: { status: "ok", dates?, file? } | { status: "sumiu" | "erro", detail }
 */
export function compare(previous, visit) {
  if (visit.status !== "ok") {
    const failures = (previous?.failures ?? 0) + 1;
    const state = { ...previous, failures };
    if (visit.status === "sumiu") return { state, note: `página fora do ar (${visit.detail})` };
    // Site que nunca abriu para o robô costuma ser bloqueio a ele, não página quebrada.
    if (!opened(previous)) return { state, note: "", manual: true };
    // Falha passageira é comum: só avisa na segunda semana seguida.
    return {
      state,
      note: failures >= 2 ? `sem acesso há ${failures} visitas (${visit.detail})` : "",
    };
  }
  if (visit.file) {
    const changed = previous?.file && previous.file !== visit.file;
    return { state: { file: visit.file }, note: changed ? "o arquivo mudou" : "" };
  }
  const dates = visit.dates ?? [];
  // Página sem nenhuma data não apaga o que já se conhecia.
  if (!dates.length) return { state: { dates: previous?.dates ?? [] }, note: "" };
  const known = new Set(previous?.dates ?? []);
  const added = previous?.dates?.length ? dates.filter((date) => !known.has(date)) : [];
  return {
    state: { dates },
    note: added.length ? `datas novas na página: ${added.slice(0, 8).join(", ")}` : "",
  };
}

/** Avisos que dependem só do cadastro. */
export function catalogNotes(edition, today) {
  if (!edition) return ["sem edição cadastrada"];
  const notes = [];
  const limit = new Date(Date.parse(today) - 90 * 86_400_000).toISOString().slice(0, 10);
  const deadline = edition.registration_deadline;
  if (!edition.continuous_enrollment && deadline && deadline < today) {
    notes.push("prazo de inscrição vencido");
  }
  if (!edition.verified_at || edition.verified_at < limit) {
    notes.push("sem verificação há mais de 90 dias");
  }
  return notes;
}
