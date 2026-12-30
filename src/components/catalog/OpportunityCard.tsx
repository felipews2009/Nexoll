import { Link } from "@tanstack/react-router";
import type { CatalogItem } from "~/domain/catalog/item";
import { deadlineText, feeLabels, modalityLabels } from "~/domain/catalog/labels";
import { StatusBadge } from "./StatusBadge";

export function OpportunityCard({ item }: { item: CatalogItem }) {
  return (
    <article className="relative flex h-full flex-col gap-2 rounded-2xl border border-border bg-surface p-5 focus-within:ring-2 focus-within:ring-focus">
      <div>
        <StatusBadge status={item.status} />
      </div>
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
      {item.summary && <p className="text-sm break-words">{item.summary}</p>}
      <p className="mt-auto pt-2 font-medium">
        {deadlineText(item.status, item.deadline, item.daysLeft, item.opens)}
      </p>
      <p className="text-sm text-text-muted">
        {[item.category, modalityLabels[item.modality], `Taxa: ${feeLabels[item.fee]}`].join(" · ")}
      </p>
    </article>
  );
}
