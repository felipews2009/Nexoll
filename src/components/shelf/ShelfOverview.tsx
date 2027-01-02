import { Link } from "@tanstack/react-router";
import { CalendarClock } from "lucide-react";
import { StatusBadge } from "~/components/catalog/StatusBadge";
import { deadlineText } from "~/domain/catalog/labels";
import { countByGroup, upcomingDeadlines, type ShelfItem } from "~/domain/shelf/summary";

const counters = [
  { group: "radar", label: "Salvas" },
  { group: "andamento", label: "Em andamento" },
  { group: "conquistas", label: "Concluídas" },
] as const;

/** Resumo e próximos prazos: o mesmo na estante real e na demonstração. */
export function ShelfOverview({ items }: { items: ShelfItem[] }) {
  const counts = countByGroup(items);
  const upcoming = upcomingDeadlines(items);
  return (
    <div className="space-y-4">
      <dl className="grid grid-cols-3 gap-2 text-center sm:gap-4">
        {counters.map(({ group, label }) => (
          <div key={group} className="flex flex-col rounded-2xl bg-surface-muted px-1 py-3">
            <dt className="order-last text-sm">{label}</dt>
            <dd className="text-3xl font-extrabold">{counts[group]}</dd>
          </div>
        ))}
      </dl>
      {upcoming.length > 0 && (
        <section aria-labelledby="prazos" className="rounded-2xl border border-border p-4">
          <h2 id="prazos" className="flex items-center gap-2 text-lg font-bold">
            <CalendarClock aria-hidden="true" className="size-5" />
            Próximos prazos
          </h2>
          <ul className="mt-2 divide-y divide-border">
            {upcoming.map((item) => (
              <li key={item.id} className="py-2">
                {item.slug ? (
                  <Link
                    to="/oportunidades/$slug"
                    params={{ slug: item.slug }}
                    className="inline-flex min-h-11 items-center font-semibold break-words underline"
                  >
                    {item.title}
                  </Link>
                ) : (
                  <p className="font-semibold break-words">{item.title}</p>
                )}
                <p className="text-sm text-text-muted">
                  {deadlineText(
                    item.status ?? "a_confirmar",
                    item.deadline,
                    item.daysLeft,
                    item.opens,
                  )}
                </p>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}

export function ItemStatus({ item }: { item: ShelfItem }) {
  if (!item.status) return null;
  return (
    <div className="space-y-1">
      <StatusBadge status={item.status} />
      <p className="text-sm">
        {deadlineText(item.status, item.deadline, item.daysLeft, item.opens)}
      </p>
    </div>
  );
}
