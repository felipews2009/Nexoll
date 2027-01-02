import { createFileRoute, Link, useLoaderData } from "@tanstack/react-router";
import { Check } from "lucide-react";
import { ItemStatus, ShelfOverview } from "~/components/shelf/ShelfOverview";
import { buttonStyles } from "~/components/ui/buttonStyles";
import { demoShelf } from "~/domain/shelf/demo";
import { groupLabels, groupOf, progressLabels, shelfGroups } from "~/domain/shelf/shelf";
import { pageHead } from "~/lib/seo";

export const Route = createFileRoute("/estante_/demonstracao")({
  loader: () => demoShelf(new Date()),
  head: () =>
    pageHead(
      "Demonstração da estante",
      "Veja um exemplo de como salvar oportunidades, acompanhar prazos e registrar conquistas.",
    ),
  component: ShelfDemo,
});

const goals = ["Ler o edital até o fim", "Separar uma hora de estudo por dia"];
const benefits = [
  "Guardar em um só lugar o que interessa a você",
  "Ver primeiro os prazos que estão mais perto",
  "Acompanhar o que está fazendo e as suas metas",
  "Organizar tudo em coleções suas e privadas",
  "Registrar resultados na sala de troféus",
];

function ShelfDemo() {
  const items = Route.useLoaderData();
  const signedIn = useLoaderData({ from: "__root__" })?.signedIn;
  return (
    <div className="mx-auto max-w-3xl space-y-8">
      <header>
        <p className="inline-block rounded-full bg-accent px-4 py-1 text-sm font-semibold text-on-accent">
          Demonstração: todos os itens são exemplos
        </p>
        <h1 className="mt-3 text-3xl font-bold tracking-tight">Estante de exemplo</h1>
        <p className="mt-2 max-w-prose text-text-muted">
          Assim fica a sua estante. As oportunidades e datas abaixo são fictícias, e nada desta
          página é salvo.
        </p>
      </header>

      <ShelfOverview items={items} />

      {shelfGroups
        .filter((group) => items.some((item) => groupOf(item.progress) === group))
        .map((stage) => (
          <section key={stage} aria-labelledby={stage}>
            <h2 id={stage} className="border-b-4 border-accent pb-1 text-2xl font-bold">
              {groupLabels[stage]}
            </h2>
            <ul className="mt-3 grid items-start gap-3 sm:grid-cols-2">
              {items
                .filter((item) => groupOf(item.progress) === stage)
                .map((item) => (
                  <li
                    key={item.id}
                    className="space-y-2 rounded-2xl border border-border bg-surface p-4"
                  >
                    <h3 className="font-bold">{item.title}</h3>
                    <p className="text-sm font-semibold text-accent-text">
                      {progressLabels[item.progress]}
                    </p>
                    {stage === "conquistas" ? (
                      <p>Menção honrosa (exemplo)</p>
                    ) : (
                      <ItemStatus item={item} />
                    )}
                  </li>
                ))}
            </ul>
          </section>
        ))}

      <section aria-labelledby="metas">
        <h2 id="metas" className="text-2xl font-bold">
          Metas
        </h2>
        <ul className="mt-3 list-disc space-y-1 pl-5">
          {goals.map((goal) => (
            <li key={goal}>{goal}</li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="criar" className="rounded-2xl bg-surface-muted p-6">
        <h2 id="criar" className="text-2xl font-bold">
          {signedIn ? "Esta é só uma demonstração" : "Monte a sua estante"}
        </h2>
        {!signedIn && (
          <ul className="mt-4 space-y-2">
            {benefits.map((benefit) => (
              <li key={benefit} className="flex gap-2">
                <Check aria-hidden="true" className="mt-1 size-5 shrink-0" />
                {benefit}
              </li>
            ))}
          </ul>
        )}
        <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
          {signedIn ? (
            <Link to="/estante" className={buttonStyles.accent}>
              Abrir minha estante
            </Link>
          ) : (
            <>
              <Link
                to="/auth"
                search={{ modo: "criar", next: "/estante" }}
                className={buttonStyles.accent}
              >
                Criar minha estante
              </Link>
              <Link to="/auth" search={{ next: "/estante" }} className={buttonStyles.outline}>
                Já tenho conta
              </Link>
            </>
          )}
          <Link to="/explorar" className={buttonStyles.outline}>
            Encontrar oportunidades
          </Link>
        </div>
      </section>
    </div>
  );
}
