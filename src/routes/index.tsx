import { createFileRoute, Link } from "@tanstack/react-router";
import { Bookshelf } from "~/components/illustrations/Bookshelf";
import { OpportunityCard } from "~/components/catalog/OpportunityCard";
import { buttonStyles } from "~/components/ui/buttonStyles";
import { phraseOfDay } from "~/domain/phrases";
import { categories } from "~/domain/taxonomy";
import { pageHead } from "~/lib/seo";
import { searchCatalog } from "~/server/catalog.functions";

export const Route = createFileRoute("/")({
  head: () =>
    pageHead(
      "Oportunidades acadêmicas para estudantes",
      "Descubra olimpíadas, vestibulares, bolsas e programas, organize seus prazos e celebre suas conquistas.",
    ),
  // Destaques nunca incluem encerradas. Se o catálogo falhar, a página inicial continua.
  loader: async () => ({
    phrase: phraseOfDay(new Date()),
    highlights: await searchCatalog({ data: { status: "aberto,em_breve" } })
      .then((page) => page.items.slice(0, 3))
      .catch(() => []),
  }),
  component: Home,
});

const steps = [
  {
    title: "Descubra",
    text: "Explore olimpíadas, bolsas, programas e outras oportunidades acadêmicas, com informações organizadas e acesso às fontes oficiais.",
  },
  {
    title: "Organize",
    text: "Monte sua estante, acompanhe prazos e organize suas metas para não perder nenhuma oportunidade.",
  },
  {
    title: "Compartilhe",
    text: "Registre suas conquistas, compartilhe experiências e troque dicas com outros estudantes.",
  },
];

function Home() {
  const { highlights, phrase } = Route.useLoaderData();
  return (
    <>
      <section className="grid items-center gap-8 md:grid-cols-2">
        <div>
          <h1 className="text-4xl leading-tight font-extrabold tracking-tight md:text-5xl">
            Descubra oportunidades que podem transformar sua trajetória
          </h1>
          <p className="mt-4 max-w-prose text-text-muted">
            Encontre olimpíadas, programas, bolsas e outras oportunidades acadêmicas em um só lugar.
            Explore novas possibilidades e descubra até onde você pode chegar.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link to="/explorar" className={buttonStyles.accent}>
              Explorar oportunidades
            </Link>
            <Link to="/estante" className={buttonStyles.outline}>
              Conhecer a estante
            </Link>
          </div>
        </div>
        <Bookshelf className="w-full" />
      </section>

      <section
        aria-labelledby="frase-do-dia"
        className="mt-10 rounded-2xl bg-surface-muted p-6 text-center"
      >
        <h2 id="frase-do-dia" className="text-sm font-semibold text-accent-text">
          Frase do dia
        </h2>
        <p className="mx-auto mt-2 max-w-2xl text-xl font-semibold text-balance md:text-2xl">
          {phrase}
        </p>
      </section>

      {highlights.length > 0 && (
        <section aria-labelledby="destaques" className="mt-14">
          <h2 id="destaques" className="text-2xl font-bold">
            Prazos mais próximos
          </h2>
          <ul className="mt-4 grid gap-4 md:grid-cols-3">
            {highlights.map((item) => (
              <li key={item.id}>
                <OpportunityCard item={item} />
              </li>
            ))}
          </ul>
        </section>
      )}

      <section aria-labelledby="como-funciona" className="mt-14">
        <h2 id="como-funciona" className="text-2xl font-bold">
          Como funciona
        </h2>
        <ol className="mt-4 grid gap-4 md:grid-cols-3">
          {steps.map((step) => (
            <li key={step.title} className="rounded-2xl border border-border bg-surface p-5">
              <h3 className="font-semibold">{step.title}</h3>
              <p className="mt-1 text-sm text-text-muted">{step.text}</p>
            </li>
          ))}
        </ol>
      </section>

      <section aria-labelledby="categorias" className="mt-14">
        <h2 id="categorias" className="text-2xl font-bold">
          Categorias
        </h2>
        <ul className="mt-4 flex flex-wrap gap-2">
          {categories.map((category) => (
            <li key={category}>
              <Link
                to="/explorar"
                search={{ categoria: category }}
                className="inline-flex min-h-11 items-center rounded-full bg-surface-muted px-4 text-sm font-medium"
              >
                {category}
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
