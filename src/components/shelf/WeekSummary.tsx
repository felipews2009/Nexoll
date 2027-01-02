import { Link } from "@tanstack/react-router";
import type { ReactNode } from "react";
import { deadlineText, formatDate, type Status } from "~/domain/catalog/labels";
import {
  closingThisWeek,
  openNotRegistered,
  relatedToCollections,
  type Tracked,
} from "~/domain/shelf/tracking";
import type { Collection } from "~/server/shelf.functions";
import type { Tracking } from "~/server/tracking.functions";
import { OpportunityLink } from "./OpportunityLink";

type Row = { key: string; slug: string | null; title: string; note: string };

const fields: Record<string, string> = {
  abertura: "Abertura das inscrições",
  prazo: "Prazo de inscrição",
  prova: "Data da prova",
};
const shown = 5;

function Block(props: {
  title: string;
  rows: Row[];
  empty: string;
  total?: number;
  open?: boolean;
  children?: ReactNode;
}) {
  const total = props.total ?? props.rows.length;
  return (
    <details open={props.open && total > 0} className="border-t border-border">
      <summary className="flex min-h-11 cursor-pointer items-center justify-between gap-3">
        <h3 className="font-semibold">{props.title}</h3>
        <span className="rounded-full bg-surface-muted px-3 text-sm font-bold">{total}</span>
      </summary>
      {props.rows.length === 0 ? (
        <p className="pb-3 text-sm text-text-muted">{props.empty}</p>
      ) : (
        <ul className="pb-2">
          {props.rows.slice(0, shown).map((row) => (
            <li key={row.key} className="pb-1">
              <OpportunityLink slug={row.slug} title={row.title} />
              <p className="text-sm text-text-muted">{row.note}</p>
            </li>
          ))}
        </ul>
      )}
      {total > shown && props.rows.length > 0 && (
        <p className="pb-2 text-sm text-text-muted">
          Mostrando {Math.min(shown, props.rows.length)} de {total}.
        </p>
      )}
      {props.children}
    </details>
  );
}

const note = (item: Tracked) =>
  deadlineText((item.status ?? "a_confirmar") as Status, item.deadline, item.daysLeft, null);

type Props = { items: Tracked[]; collections: Collection[]; tracking: Tracking };

export function WeekSummary({ items, collections, tracking }: Props) {
  const toRow = (item: Tracked): Row => ({
    key: item.opportunityId,
    slug: item.slug,
    title: item.title,
    note: note(item),
  });
  const changes = tracking.changes.flatMap((change) => {
    const item = items.find((entry) => entry.opportunityId === change.opportunityId);
    if (!item) return [];
    const text = `${fields[change.field] ?? change.field}: de ${formatDate(change.oldDate)} para ${formatDate(change.newDate)}`;
    return [{ key: String(change.id), slug: item.slug, title: item.title, note: text }];
  });
  const related = relatedToCollections(tracking.recent, items, collections);

  return (
    <section aria-labelledby="semana" className="rounded-2xl border border-border bg-surface p-4">
      <h2 id="semana" className="mb-2 text-xl font-bold">
        Sua semana de oportunidades
      </h2>
      <Block
        title="Prazos nos próximos 7 dias"
        rows={closingThisWeek(items).map(toRow)}
        empty="Nenhuma oportunidade salva encerra nesta semana."
        open
      />
      <Block
        title="Inscrições ainda não concluídas"
        rows={openNotRegistered(items).map(toRow)}
        empty="Nenhuma inscrição aberta esperando por você."
      />
      <Block
        title="Mudanças de datas"
        rows={changes}
        empty="Nenhuma data das suas oportunidades mudou nos últimos 7 dias."
        open
      />
      <Block
        title="Novidades para as suas coleções"
        rows={related.map((item) => ({
          key: item.id,
          slug: item.slug,
          title: item.title,
          note: `Relacionada a: ${item.collections.join(", ")}`,
        }))}
        empty="Nada novo parecido com o que está nas suas coleções (mesma categoria e área)."
      />
      <Block
        title="Novas no catálogo"
        rows={tracking.recent.map((item) => ({
          key: item.id,
          slug: item.slug,
          title: item.title,
          note: item.category,
        }))}
        total={tracking.recentTotal}
        empty="Nenhuma oportunidade nova nos últimos 7 dias."
      >
        <Link
          to="/explorar"
          search={{ ordem: "recentes" }}
          className="inline-flex min-h-11 items-center underline"
        >
          Ver as mais recentes
        </Link>
      </Block>
    </section>
  );
}
