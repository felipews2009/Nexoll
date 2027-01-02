import { Link } from "@tanstack/react-router";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { buttonStyles } from "~/components/ui/buttonStyles";
import { formatDate } from "~/domain/catalog/labels";
import { monthLabel, monthWeeks, shiftMonth } from "~/domain/shelf/month";
import { progressLabels } from "~/domain/shelf/shelf";
import { unique, type Tracked } from "~/domain/shelf/tracking";
import { OpportunityLink } from "./OpportunityLink";

const weekdays = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"];

type Props = { items: Tracked[]; month: string; today: string };

export function ShelfCalendar({ items, month, today }: Props) {
  const events = unique(items)
    .flatMap((item) =>
      item.progress !== "nao_participar" && item.deadline?.startsWith(month)
        ? [{ item, deadline: item.deadline, day: Number(item.deadline.slice(8, 10)) }]
        : [],
    )
    .sort((a, b) => a.day - b.day);
  const arrow = (by: number, label: string, Icon: typeof ChevronLeft) => (
    <Link
      to="/estante"
      search={{ aba: "calendario", mes: shiftMonth(month, by) }}
      resetScroll={false}
      className={`${buttonStyles.outline} px-3`}
      aria-label={label}
    >
      <Icon aria-hidden="true" className="size-5" />
    </Link>
  );

  return (
    <section aria-labelledby="mes" className="space-y-4">
      <div className="flex items-center justify-between gap-2">
        {arrow(-1, "Mês anterior", ChevronLeft)}
        <h2 id="mes" className="text-xl font-bold" aria-live="polite">
          {monthLabel(month)}
        </h2>
        {arrow(1, "Próximo mês", ChevronRight)}
      </div>
      <table className="w-full table-fixed text-center">
        <caption className="sr-only">Prazos de inscrição em {monthLabel(month)}</caption>
        <thead>
          <tr>
            {weekdays.map((day) => (
              <th key={day} scope="col" className="py-1 text-xs font-semibold text-text-muted">
                {day}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {monthWeeks(month).map((days, week) => (
            <tr key={week}>
              {days.map((day, index) => {
                const count = events.filter((event) => event.day === day).length;
                const date = day ? `${month}-${String(day).padStart(2, "0")}` : "";
                const isToday = date === today;
                return (
                  <td key={index} className="h-12 border border-border p-0 align-middle">
                    {day && count === 0 && (
                      <span className={isToday ? "font-extrabold underline" : ""}>{day}</span>
                    )}
                    {day && count > 0 && (
                      <a
                        href={`#dia-${day}`}
                        className="flex h-full min-h-11 flex-col items-center justify-center bg-accent font-bold text-on-accent"
                        aria-label={`${formatDate(date)}: ${count === 1 ? "1 prazo" : `${count} prazos`}`}
                      >
                        <span className={isToday ? "underline" : ""}>{day}</span>
                        <span aria-hidden="true" className="text-xs">
                          {count === 1 ? "•" : count}
                        </span>
                      </a>
                    )}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
      {events.length === 0 ? (
        <p className="text-text-muted">
          Nenhum prazo confirmado das suas oportunidades salvas neste mês.
        </p>
      ) : (
        <ol className="space-y-2">
          {events.map(({ item, deadline, day }, index) => (
            <li
              key={item.opportunityId}
              id={events[index - 1]?.day === day ? undefined : `dia-${day}`}
              className="rounded-xl border border-border bg-surface p-3"
            >
              <p className="text-sm font-semibold text-accent-text">
                Encerram as inscrições em {formatDate(deadline)}
              </p>
              <OpportunityLink slug={item.slug} title={item.title} />
              <p className="text-sm text-text-muted">Meu status: {progressLabels[item.progress]}</p>
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}
