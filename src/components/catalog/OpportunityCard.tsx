import { Link } from "@tanstack/react-router";
import { CalendarClock } from "lucide-react";
import type { CatalogItem } from "~/domain/catalog/item";
import {
  closingSoon,
  deadlineText,
  feeText,
  formatDate,
  levelsText,
  modalityLabels,
} from "~/domain/catalog/labels";
import { StatusBadge } from "./StatusBadge";

export function OpportunityCard({ item }: { item: CatalogItem }) {
  const urgent = closingSoon(item.status, item.daysLeft);
  const facts = [
    ["Taxa", feeText(item.fee, item.feeAmount)],
    ["Escolaridade", levelsText(item.levels)],
    ["Modalidade", modalityLabels[item.modality]],
  ] as const;

  return (
    <article className="relative flex h-full flex-col gap-3 rounded-2xl border border-border bg-surface p-5 focus-within:ring-2 focus-within:ring-focus">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm font-semibold text-accent-text">{item.category}</p>
        <StatusBadge status={item.status} />
      </div>
      <div>
        <h3 className="text-lg leading-snug font-bold break-words">
          {/* O link cobre o cartão inteiro, para o alvo de toque ser grande. */}
          <Link
            to="/oportunidades/$slug"
            params={{ slug: item.slug }}
            className="after:absolute after:inset-0"
          >
            {item.title}
          </Link>
        </h3>
        <p className="text-sm text-text-muted">{item.organizer}</p>
      </div>
      {item.summary && <p className="line-clamp-2 text-sm break-words">{item.summary}</p>}
      <div
        className={`mt-auto flex gap-3 rounded-xl bg-surface-muted p-3 ${urgent ? "border-l-4 border-accent" : ""}`}
      >
        <CalendarClock aria-hidden="true" className="mt-0.5 size-5 shrink-0" />
        <div>
          <p className="text-sm text-text-muted">Prazo de inscrição</p>
          <p className="font-bold">
            {deadlineText(item.status, item.deadline, item.daysLeft, item.opens)}
          </p>
          {item.status === "em_breve" && item.deadline && (
            <p className="text-sm">Vai até {formatDate(item.deadline)}</p>
          )}
          {urgent && <p className="text-sm font-semibold text-accent-text">Encerra em breve</p>}
        </div>
      </div>
      <dl className="grid grid-cols-2 gap-x-3 gap-y-2 text-sm">
        {facts.map(([term, value]) => (
          <div key={term} className={term === "Escolaridade" ? "col-span-2 order-last" : ""}>
            <dt className="text-text-muted">{term}</dt>
            <dd className="font-medium break-words">{value}</dd>
          </div>
        ))}
      </dl>
      {item.verifiedAt && (
        <p className="border-t border-border pt-2 text-xs text-text-muted">
          Conferido em {formatDate(item.verifiedAt)}
        </p>
      )}
    </article>
  );
}
