import type { Status } from "~/domain/catalog/labels";
import type { ShelfStage } from "./shelf";

export type ShelfItem = {
  id: string;
  title: string;
  slug: string | null;
  stage: ShelfStage;
  status: Status | null;
  opens: string | null;
  deadline: string | null;
  daysLeft: number | null;
};

export function countByStage(items: readonly { stage: ShelfStage }[]) {
  const count = (stage: ShelfStage) => items.filter((item) => item.stage === stage).length;
  return { radar: count("radar"), andamento: count("andamento"), conquistas: count("conquistas") };
}

/** Os três prazos mais próximos do que ainda não foi concluído. */
export function upcomingDeadlines<T extends ShelfItem>(items: readonly T[]) {
  return items
    .filter(
      (item) =>
        item.stage !== "conquistas" &&
        (item.status === "aberto" || item.status === "em_breve") &&
        item.daysLeft !== null,
    )
    .sort((a, b) => (a.daysLeft ?? 0) - (b.daysLeft ?? 0))
    .slice(0, 3);
}
