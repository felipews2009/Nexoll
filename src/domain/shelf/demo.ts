import type { ShelfItem } from "./summary";

const day = 86_400_000;

/**
 * Estante de demonstração: itens inventados, sem relação com pessoas ou editais reais.
 * As datas são contadas a partir de hoje para o exemplo nunca parecer vencido.
 */
export function demoShelf(now: Date): ShelfItem[] {
  const today = new Intl.DateTimeFormat("en-CA", { timeZone: "America/Sao_Paulo" }).format(now);
  const inDays = (days: number) =>
    new Date(Date.parse(today) + days * day).toISOString().slice(0, 10);
  const item = (id: string, title: string, rest: Partial<ShelfItem>): ShelfItem => ({
    id,
    title,
    slug: null,
    progress: "interesse",
    status: "aberto",
    opens: null,
    deadline: null,
    daysLeft: null,
    ...rest,
  });
  const due = (days: number) => ({ deadline: inDays(days), daysLeft: days });

  return [
    item("1", "Olimpíada de Ciências (exemplo)", { progress: "quero_participar", ...due(5) }),
    item("2", "Bolsa de Estudos (exemplo)", due(18)),
    item("3", "Programa de Intercâmbio (exemplo)", {
      status: "em_breve",
      opens: inDays(30),
      ...due(60),
    }),
    item("4", "Vestibular (exemplo)", { progress: "inscrito", ...due(12) }),
    item("5", "Curso de Iniciação Científica (exemplo)", {
      progress: "em_preparacao",
      status: "encerrado",
      deadline: inDays(-10),
    }),
    item("6", "Olimpíada de Matemática (exemplo)", {
      progress: "concluido",
      status: "encerrado",
      deadline: inDays(-90),
    }),
  ];
}
