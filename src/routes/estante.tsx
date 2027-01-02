import { createFileRoute, Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { EntryCard } from "~/components/shelf/EntryCard";
import { GoalList } from "~/components/shelf/GoalList";
import { ShelfOverview } from "~/components/shelf/ShelfOverview";
import { ToggleButton } from "~/components/social/ToggleButton";
import { shelfStages, stageLabels, type ShelfStage } from "~/domain/shelf/shelf";
import { requireViewer } from "~/lib/requireViewer";
import { pageHead } from "~/lib/seo";
import { getShelf } from "~/server/shelf.functions";
import { setFollow } from "~/server/social.functions";

export const Route = createFileRoute("/estante")({
  loader: async () => {
    await requireViewer("/estante");
    return getShelf();
  },
  head: () => pageHead("Minha estante", "Oportunidades salvas, metas e conquistas."),
  component: Estante,
});

const emptyText: Record<ShelfStage, string> = {
  radar: "Nada salvo ainda. Use “Salvar na estante” na página de uma oportunidade.",
  andamento: "Mova para cá o que você já está fazendo.",
  conquistas: "Seus resultados aparecem aqui.",
};

function Estante() {
  const { entries, goals, following } = Route.useLoaderData();
  const follow = useServerFn(setFollow);

  return (
    <div className="mx-auto max-w-3xl space-y-10">
      <h1 className="text-3xl font-bold tracking-tight">Minha estante</h1>
      <ShelfOverview items={entries} />
      {shelfStages.map((stage) => {
        const items = entries.filter((entry) => entry.stage === stage);
        return (
          <section key={stage} aria-labelledby={stage}>
            <h2 id={stage} className="border-b-4 border-accent pb-1 text-2xl font-bold">
              {stageLabels[stage]}
            </h2>
            {items.length === 0 ? (
              <p className="mt-3 text-text-muted">{emptyText[stage]}</p>
            ) : (
              <ul className="mt-3 grid items-start gap-3 sm:grid-cols-2">
                {items.map((entry) => (
                  <EntryCard key={entry.id} entry={entry} />
                ))}
              </ul>
            )}
          </section>
        );
      })}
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
