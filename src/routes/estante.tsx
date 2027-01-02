import { createFileRoute, Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { CollectionManager } from "~/components/shelf/CollectionManager";
import { ShelfFilters, type ShelfSearch } from "~/components/shelf/ShelfFilters";
import { EntryCard } from "~/components/shelf/EntryCard";
import { GoalList } from "~/components/shelf/GoalList";
import { ShelfOverview } from "~/components/shelf/ShelfOverview";
import { Reminders } from "~/components/shelf/Reminders";
import { ShelfCalendar } from "~/components/shelf/ShelfCalendar";
import { WeekSummary } from "~/components/shelf/WeekSummary";
import { buttonStyles } from "~/components/ui/buttonStyles";
import { parseMonth } from "~/domain/shelf/month";
import { getTracking } from "~/server/tracking.functions";
import { ToggleButton } from "~/components/social/ToggleButton";
import {
  groupLabels,
  groupOf,
  shelfGroups,
  shelfStatuses,
  type ShelfGroup,
} from "~/domain/shelf/shelf";
import { requireViewer } from "~/lib/requireViewer";
import { pageHead } from "~/lib/seo";
import { getShelf } from "~/server/shelf.functions";
import { setFollow } from "~/server/social.functions";

export const Route = createFileRoute("/estante")({
  validateSearch: (raw: Record<string, unknown>): ShelfSearch => {
    const status = shelfStatuses.find((item) => item === raw["status"]);
    const colecao = typeof raw["colecao"] === "string" ? raw["colecao"] : "";
    const mes = typeof raw["mes"] === "string" ? raw["mes"] : "";
    return {
      ...(status ? { status } : {}),
      ...(colecao ? { colecao } : {}),
      ...(raw["aba"] === "calendario" ? { aba: "calendario" as const } : {}),
      ...(mes ? { mes } : {}),
    };
  },
  loader: async () => {
    await requireViewer("/estante");
    const [shelf, tracking] = await Promise.all([getShelf(), getTracking()]);
    return { ...shelf, tracking };
  },
  head: () => pageHead("Minha estante", "Oportunidades salvas, metas e conquistas."),
  component: Estante,
});

const views = [
  { label: "Lista", aba: undefined },
  { label: "Calendário", aba: "calendario" as const },
];

const emptyText: Record<ShelfGroup, string> = {
  radar: "Nada salvo ainda. Use “Salvar na estante” na página de uma oportunidade.",
  andamento: "O que estiver com status “Inscrito” ou “Em preparação” aparece aqui.",
  conquistas: "Seus resultados aparecem aqui.",
  fora: "",
};

function Estante() {
  const { entries, collections, goals, following, tracking } = Route.useLoaderData();
  const search = Route.useSearch();
  const follow = useServerFn(setFollow);
  // Coleção excluída ou endereço antigo: o filtro é ignorado.
  const colecao = collections.some((item) => item.id === search.colecao)
    ? search.colecao
    : undefined;
  const filtering = Boolean(search.status || colecao);
  const shown = entries.filter(
    (entry) =>
      (!search.status || entry.progress === search.status) &&
      (!colecao || entry.collectionIds.includes(colecao)),
  );

  return (
    <div className="mx-auto max-w-3xl space-y-8">
      <h1 className="text-3xl font-bold tracking-tight">Minha estante</h1>
      <ShelfOverview items={entries} />
      <Reminders items={entries} tracking={tracking} />
      <WeekSummary items={entries} collections={collections} tracking={tracking} />
      <nav aria-label="Visualização da estante" className="grid grid-cols-2 gap-2">
        {views.map(({ label, aba }) => (
          <Link
            key={label}
            to="/estante"
            search={aba ? { aba } : {}}
            resetScroll={false}
            aria-current={search.aba === aba ? "page" : undefined}
            activeOptions={{ exact: true }}
            className={search.aba === aba ? buttonStyles.primary : buttonStyles.outline}
          >
            {label}
          </Link>
        ))}
      </nav>
      {search.aba === "calendario" ? (
        <ShelfCalendar
          items={entries}
          month={parseMonth(search.mes, tracking.today)}
          today={tracking.today}
        />
      ) : (
        <>
          <CollectionManager collections={collections} entries={entries} />
          <ShelfFilters
            search={colecao ? { ...search, colecao } : { ...search, colecao: "" }}
            collections={collections}
            entries={entries}
          />
          {filtering && (
            <p role="status">
              {shown.length === 0
                ? "Nenhuma oportunidade com esses filtros."
                : `Mostrando ${shown.length} de ${entries.length}.`}
            </p>
          )}
          {shelfGroups.map((group) => {
            const items = shown.filter((entry) => groupOf(entry.progress) === group);
            // Com filtro, ou em "Fora dos planos", seção vazia não aparece.
            if (items.length === 0 && (filtering || group === "fora")) return null;
            return (
              <section key={group} aria-labelledby={group}>
                <h2 id={group} className="border-b-4 border-accent pb-1 text-2xl font-bold">
                  {groupLabels[group]}
                </h2>
                {items.length === 0 ? (
                  <p className="mt-3 text-text-muted">{emptyText[group]}</p>
                ) : (
                  <ul className="mt-3 grid items-start gap-3 sm:grid-cols-2">
                    {items.map((entry) => (
                      <EntryCard key={entry.id} entry={entry} collections={collections} />
                    ))}
                  </ul>
                )}
              </section>
            );
          })}
        </>
      )}
      <GoalList goals={goals} />
      {following.length > 0 && (
        <section aria-labelledby="seguindo">
          <h2 id="seguindo" className="text-2xl font-bold">
            Quem você segue
          </h2>
          <ul className="mt-3 space-y-3">
            {following.map((person) => (
              <li key={person.id} className="flex flex-wrap items-center justify-between gap-3">
                {person.username ? (
                  <Link
                    to="/u/$username"
                    params={{ username: person.username }}
                    className="inline-flex min-h-11 items-center underline"
                  >
                    {person.displayName}
                  </Link>
                ) : (
                  <span>Perfil agora privado</span>
                )}
                <ToggleButton
                  pressed
                  label="Seguir"
                  pressedLabel="Deixar de seguir"
                  action={(on) => follow({ data: { profileId: person.id, on } })}
                />
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
