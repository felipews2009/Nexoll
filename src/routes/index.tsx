import { createFileRoute, Link } from "@tanstack/react-router";
import { Bookshelf } from "~/components/illustrations/Bookshelf";
import { buttonStyles } from "~/components/ui/buttonStyles";
import { categories } from "~/domain/taxonomy";
import { pageHead } from "~/lib/seo";

export const Route = createFileRoute("/")({
  head: () =>
    pageHead(
      "Oportunidades acadêmicas para estudantes",
      "Descubra olimpíadas, vestibulares, bolsas e programas, organize seus prazos e celebre suas conquistas.",
    ),
  component: Home,
});

const steps = [
  { title: "Descubra", text: "Oportunidades com link para a fonte oficial." },
  { title: "Organize", text: "Sua estante, suas metas e os prazos que importam para você." },
  { title: "Celebre", text: "Registre conquistas e troque dicas com outros estudantes." },
];

function Home() {
  return (
    <>
      <section className="grid items-center gap-8 md:grid-cols-2">
        <div>
          <h1 className="text-4xl leading-tight font-extrabold tracking-tight md:text-5xl">
            Seu próximo passo pode começar na estante.
          </h1>
          <p className="mt-4 max-w-prose text-text-muted">
            O Nexoll está sendo construído para reunir oportunidades acadêmicas em um só lugar, com
            prazos claros e fontes oficiais.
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

      <section aria-labelledby="como-funciona" className="mt-14">
        <h2 id="como-funciona" className="text-2xl font-bold">
          Como vai funcionar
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
            <li key={category} className="rounded-full bg-surface-muted px-4 py-2 text-sm">
              {category}
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
