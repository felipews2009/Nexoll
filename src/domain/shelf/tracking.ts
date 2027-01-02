import type { Category, Area } from "~/domain/taxonomy";
import { groupOf, type ShelfStatus } from "./shelf";

export type Tracked = {
  opportunityId: string;
  title: string;
  slug: string | null;
  progress: ShelfStatus;
  deadline: string | null;
  daysLeft: number | null;
  status: string | null;
  category: Category | null;
  areas: Area[];
  collectionIds: string[];
};

export const reminderDays = [7, 3, 1] as const;
export type ReminderDays = (typeof reminderDays)[number];
export type ReminderSettings = { enabled: boolean; seven: boolean; three: boolean; one: boolean };
export const defaultSettings: ReminderSettings = {
  enabled: true,
  seven: true,
  three: true,
  one: true,
};
export type ReminderRead = { opportunityId: string; deadline: string; days: number };
export type Reminder<T> = { item: T; deadline: string; days: ReminderDays };

/** Quem ainda pode se inscrever: fora os inscritos, concluídos e descartados. */
export const pendingRegistration = (status: ShelfStatus) =>
  status === "interesse" || status === "quero_participar" || status === "em_preparacao";

/** A mesma oportunidade salva em duas edições conta uma vez. */
export function unique<T extends { opportunityId: string }>(items: readonly T[]) {
  return [...new Map(items.map((item) => [item.opportunityId, item])).values()];
}

/**
 * No máximo um aviso por oportunidade: o da antecedência mais próxima já alcançada.
 * Sem prazo confirmado, não há aviso.
 */
export function reminders<T extends Tracked>(
  items: readonly T[],
  settings: ReminderSettings,
  reads: readonly ReminderRead[],
): Reminder<T>[] {
  if (!settings.enabled) return [];
  const active = { 7: settings.seven, 3: settings.three, 1: settings.one };
  return unique(items)
    .flatMap((item) => {
      const { deadline, daysLeft } = item;
      if (!deadline || daysLeft === null || daysLeft < 0) return [];
      if (!pendingRegistration(item.progress)) return [];
      const days = [1, 3, 7].find((value) => daysLeft <= value && active[value as ReminderDays]) as
        ReminderDays | undefined;
      const seen = reads.some(
        (read) =>
          read.opportunityId === item.opportunityId &&
          read.deadline === deadline &&
          read.days === days,
      );
      return days && !seen ? [{ item, deadline, days }] : [];
    })
    .sort((a, b) => (a.item.daysLeft ?? 0) - (b.item.daysLeft ?? 0));
}

export const closingThisWeek = <T extends Tracked>(items: readonly T[]) =>
  unique(items)
    .filter(
      (item) =>
        groupOf(item.progress) !== "fora" &&
        groupOf(item.progress) !== "conquistas" &&
        item.daysLeft !== null &&
        item.daysLeft >= 0 &&
        item.daysLeft <= 7,
    )
    .sort((a, b) => (a.daysLeft ?? 0) - (b.daysLeft ?? 0));

export const openNotRegistered = <T extends Tracked>(items: readonly T[]) =>
  unique(items).filter((item) => item.status === "aberto" && pendingRegistration(item.progress));

export type NewItem = {
  id: string;
  slug: string;
  title: string;
  category: Category;
  areas: Area[];
};

/** Novidade "relacionada": mesma categoria e alguma área de um item da coleção. */
export function relatedToCollections(
  recent: readonly NewItem[],
  items: readonly Tracked[],
  collections: readonly { id: string; name: string }[],
) {
  const saved = new Set(items.map((item) => item.opportunityId));
  return recent.flatMap((candidate) => {
    if (saved.has(candidate.id)) return [];
    const names = collections
      .filter((collection) =>
        items.some(
          (item) =>
            item.collectionIds.includes(collection.id) &&
            item.category === candidate.category &&
            item.areas.some((area) => candidate.areas.includes(area)),
        ),
      )
      .map((collection) => collection.name);
    return names.length ? [{ ...candidate, collections: names }] : [];
  });
}
