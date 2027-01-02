import type { Level } from "~/domain/taxonomy";

export const statuses = ["aberto", "em_breve", "a_confirmar", "encerrado"] as const;
export type Status = (typeof statuses)[number];
export const statusLabels: Record<Status, string> = {
  aberto: "Inscrições abertas",
  em_breve: "Abre em breve",
  a_confirmar: "Datas a confirmar",
  encerrado: "Encerrado",
};

export const modalities = ["online", "presencial", "hibrida", "a_confirmar"] as const;
export type Modality = (typeof modalities)[number];
export const modalityLabels: Record<Modality, string> = {
  online: "Online",
  presencial: "Presencial",
  hibrida: "Híbrida",
  a_confirmar: "A confirmar",
};

export const fees = ["gratuita", "paga", "paga_com_isencao", "a_confirmar"] as const;
export type Fee = (typeof fees)[number];
export const feeLabels: Record<Fee, string> = {
  gratuita: "Gratuita",
  paga: "Paga",
  paga_com_isencao: "Paga, com isenção",
  a_confirmar: "A confirmar",
};

export const levelLabels: Record<Level, string> = {
  fundamental_1: "Fundamental I",
  fundamental_2: "Fundamental II",
  medio_1: "1º ano do médio",
  medio_2: "2º ano do médio",
  medio_3: "3º ano do médio",
  tecnico: "Técnico",
  pre_vestibular: "Pré-vestibular",
  superior: "Superior",
};

export const unconfirmed = "A confirmar";

const medio: Partial<Record<Level, string>> = { medio_1: "1º", medio_2: "2º", medio_3: "3º" };

/** Resumo curto da escolaridade para o cartão; os três anos do médio viram um item só. */
export function levelsText(values: readonly string[]) {
  const known = (Object.keys(levelLabels) as Level[]).filter((level) => values.includes(level));
  const years = known.flatMap((level) => medio[level] ?? []);
  const parts = known.flatMap((level) => {
    if (!medio[level]) return [levelLabels[level]];
    if (medio[level] !== years[0]) return [];
    if (years.length === 3) return ["Ensino médio"];
    return [`Médio (${years.join(" e ")} ano)`];
  });
  return parts.join(", ") || unconfirmed;
}

export function feeText(fee: Fee, amount: number | null) {
  if (amount === null) return feeLabels[fee];
  return `${feeLabels[fee]} (R$ ${amount.toFixed(2).replace(".", ",")})`;
}

/** Aviso de urgência: só para inscrição aberta com prazo em até 7 dias. */
export function closingSoon(status: Status, daysLeft: number | null) {
  return status === "aberto" && daysLeft !== null && daysLeft <= 7;
}

/** Formata "AAAA-MM-DD" sem passar por Date, para o fuso não mudar o dia. */
export function formatDate(value: string | null | undefined) {
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(value ?? "");
  return match ? `${match[3]}/${match[2]}/${match[1]}` : unconfirmed;
}

export function deadlineText(
  status: Status,
  deadline: string | null,
  daysLeft: number | null,
  opens: string | null,
) {
  if (status === "em_breve") return `Inscrições a partir de ${formatDate(opens)}`;
  if (status === "encerrado") return `Encerrou em ${formatDate(deadline)}`;
  if (!deadline) return status === "aberto" ? "Inscrição contínua" : "Prazo a confirmar";
  if (daysLeft === 0) return "Último dia para se inscrever";
  const rest = daysLeft === 1 ? "falta 1 dia" : `faltam ${daysLeft} dias`;
  return `Até ${formatDate(deadline)}${daysLeft === null ? "" : ` (${rest})`}`;
}
