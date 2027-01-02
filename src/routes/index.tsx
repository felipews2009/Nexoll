import { createFileRoute, Link, useLoaderData } from "@tanstack/react-router";
import { Hero } from "~/components/home/Hero";
import { HowItWorks } from "~/components/home/HowItWorks";
import { OpportunityCard } from "~/components/catalog/OpportunityCard";
import { phraseOfDay } from "~/domain/phrases";
import { categories } from "~/domain/taxonomy";
import { pageHead } from "~/lib/seo";
import { searchCatalog } from "~/server/catalog.functions";

export const Route = createFileRoute("/")({
  head: () =>
    pageHead(
      "Oportunidades acadêmicas para estudantes",
      "Descubra olimpíadas, bolsas, vestibulares e programas acadêmicos, acompanhe prazos e construa sua trajetória.",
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

function Home() {
  const { highlights, phrase } = Route.useLoaderData();
  const signedIn = useLoaderData({ from: "__root__" })?.signedIn ?? false;
  return (
    <>
      <Hero signedIn={signedIn} />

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

      <HowItWorks />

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
