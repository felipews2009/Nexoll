import type { CalendarEvent } from "./calendar";
import type { CatalogItem } from "./item";

export type Stage = {
  id: string;
  name: string;
  description: string;
  startsOn: string | null;
  endsOn: string | null;
};

export type Detail = CatalogItem & {
  editionId: string | null;
  description: string;
  officialUrl: string;
  year: number | null;
  noticeUrl: string | null;
  sourceUrl: string | null;
  verifiedAt: string | null;
  scope: string | null;
  states: string[];
  levels: string[];
  ageMin: number | null;
  ageMax: number | null;
  schoolType: string;
  enrolledBy: string;
  requirements: string[];
  feeAmount: number | null;
  examStart: string | null;
  examEnd: string | null;
  results: string | null;
  stages: Stage[];
};

export const scopeLabels: Record<string, string> = {
  nacional: "Nacional",
  regional: "Regional",
  estadual: "Estadual",
  municipal: "Municipal",
  internacional: "Internacional",
};
export const schoolTypeLabels: Record<string, string> = {
  publica: "Escola pública",
  privada: "Escola privada",
  qualquer: "Pública ou privada",
  a_confirmar: "A confirmar",
};
export const enrolledByLabels: Record<string, string> = {
  estudante: "O próprio estudante",
  escola: "A escola",
  ambos: "O estudante ou a escola",
  a_confirmar: "A confirmar",
};

export function ageText(min: number | null, max: number | null) {
  if (min !== null && max !== null) return `De ${min} a ${max} anos`;
  if (min !== null) return `A partir de ${min} anos`;
  if (max !== null) return `Até ${max} anos`;
  return "A confirmar";
}

/** Só datas confirmadas viram evento. */
export function calendarEvents(detail: Detail): CalendarEvent[] {
  const events: CalendarEvent[] = [];
  const add = (key: string, label: string, start: string | null, end?: string | null) => {
    if (start)
      events.push({
        id: `${detail.id}-${key}`,
        title: `${label}: ${detail.title}`,
        start,
        end: end ?? null,
      });
  };
  add("abertura", "Abrem as inscrições", detail.opens);
  add("prazo", "Último dia de inscrição", detail.deadline);
  if (detail.stages.length) {
    for (const stage of detail.stages) add(stage.id, stage.name, stage.startsOn, stage.endsOn);
  } else {
    add("prova", "Prova", detail.examStart, detail.examEnd);
  }
  add("resultado", "Resultado", detail.results);
  return events;
}
