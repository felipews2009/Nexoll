import type { Status } from "~/domain/catalog/labels";
import { groupOf, type ShelfGroup, type ShelfStatus } from "./shelf";

export type ShelfItem = {
  id: string;
  title: string;
  slug: string | null;
  progress: ShelfStatus;
  status: Status | null;
  opens: string | null;
  deadline: string | null;
  daysLeft: number | null;
};

export function countByGroup(items: readonly { progress: ShelfStatus }[]) {
  const count = (group: ShelfGroup) =>
    items.filter((item) => groupOf(item.progress) === group).length;
  return { radar: count("radar"), andamento: count("andamento"), conquistas: count("conquistas") };
}

/** Os três prazos mais próximos do que ainda está nos planos. */
export function upcomingDeadlines<T extends ShelfItem>(items: readonly T[]) {
  return items
    .filter(
      (item) =>
        (groupOf(item.progress) === "radar" || groupOf(item.progress) === "andamento") &&
        (item.status === "aberto" || item.status === "em_breve") &&
        item.daysLeft !== null,
    )
    .sort((a, b) => (a.daysLeft ?? 0) - (b.daysLeft ?? 0))
    .slice(0, 3);
}
