import { createFileRoute, Link, useLoaderData } from "@tanstack/react-router";
import { buttonStyles } from "~/components/ui/buttonStyles";
import { stageLabels, shelfStages, type ShelfStage } from "~/domain/shelf/shelf";
import { pageHead } from "~/lib/seo";

export const Route = createFileRoute("/estante_/demonstracao")({
  head: () =>
    pageHead(
      "Demonstração da estante",
      "Veja um exemplo de como salvar oportunidades, acompanhar metas e registrar conquistas.",
    ),
  component: ShelfDemo,
});

// Itens inventados e genéricos: não são oportunidades reais nem têm datas.
const examples: Record<ShelfStage, { title: string; note: string }> = {
  radar: { title: "Olimpíada de ciências (exemplo)", note: "Salva para ler o edital." },
  andamento: { title: "Programa de bolsas (exemplo)", note: "Reunindo os documentos." },
  conquistas: { title: "Olimpíada de matemática (exemplo)", note: "Menção honrosa." },
};

const goals = ["Ler o edital até o fim", "Separar uma hora de estudo por dia"];

function ShelfDemo() {
  const signedIn = useLoaderData({ from: "__root__" })?.signedIn;
  return (
    <div className="mx-auto max-w-3xl space-y-10">
      <header>
        <p className="inline-block rounded-full bg-surface-muted px-4 py-1 text-sm font-semibold">
          Demonstração com dados fictícios
        </p>
        <h1 className="mt-3 text-3xl font-bold tracking-tight">Assim funciona a estante</h1>
        <p className="mt-2 max-w-prose text-text-muted">
          Você salva o que interessa, move conforme avança e guarda o que conquistou. Nada desta
          página é salvo.
        </p>
      </header>
      {shelfStages.map((stage) => (
        <section key={stage} aria-labelledby={stage}>
          <h2 id={stage} className="border-b-4 border-accent pb-1 text-2xl font-bold">
            {stageLabels[stage]}
          </h2>
          <div className="mt-3 rounded-2xl border border-border bg-surface p-4 sm:max-w-sm">
            <h3 className="font-bold">{examples[stage].title}</h3>
            <p className="mt-1 text-text-muted">{examples[stage].note}</p>
          </div>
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
      <div className="flex flex-col gap-3 rounded-2xl bg-surface-muted p-6 sm:flex-row sm:flex-wrap">
        {signedIn ? (
          <Link to="/estante" className={buttonStyles.accent}>
            Abrir minha estante
          </Link>
        ) : (
          <Link
            to="/auth"
            search={{ modo: "criar", next: "/estante" }}
            className={buttonStyles.accent}
          >
            Criar minha estante
          </Link>
        )}
        <Link to="/explorar" className={buttonStyles.outline}>
          Encontrar oportunidades
        </Link>
      </div>
    </div>
  );
}
