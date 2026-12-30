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
