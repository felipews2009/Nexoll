import { createFileRoute, Link } from "@tanstack/react-router";
import { BadgeCheck, Info, Layers, Lightbulb, RefreshCw, TriangleAlert } from "lucide-react";
import { HowItWorks } from "~/components/home/HowItWorks";
import { buttonStyles } from "~/components/ui/buttonStyles";
import { contactEmail, reportLink, responsible } from "~/domain/legal";
import { categories } from "~/domain/taxonomy";
import { pageHead } from "~/lib/seo";

export const Route = createFileRoute("/sobre")({
  head: () =>
    pageHead(
      "Sobre o Nexoll",
      "Nossa missão, como selecionamos as oportunidades e como contribuir com o projeto.",
    ),
  component: About,
});

const selection = [
  {
    icon: BadgeCheck,
    title: "Fontes oficiais",
    text: "Cada oportunidade leva à página oficial de quem a organiza. O que não conseguimos confirmar aparece como “A confirmar”.",
  },
  {
    icon: Layers,
    title: "Organização",
    text: `As oportunidades são agrupadas em ${categories.join(", ")}. A busca também filtra por área, escolaridade, estado, modalidade e taxa.`,
  },
  {
    icon: RefreshCw,
    title: "Atualização",
    text: "Uma rotina semanal procura links fora do ar e mudanças de datas nas fontes. Ela apenas avisa: a correção é feita depois de uma conferência manual.",
  },
];

const heading = "text-2xl font-bold tracking-tight md:text-3xl";
const card = "rounded-2xl border border-border bg-surface p-6";
const iconBox = "flex size-12 items-center justify-center rounded-xl bg-surface-muted text-primary";

function About() {
  return (
    <>
      <header className="rounded-3xl bg-surface-muted px-6 py-10 md:px-12 md:py-14">
        <h1 className="text-4xl font-extrabold tracking-tight md:text-5xl">Sobre o Nexoll</h1>
        <p className="mt-4 max-w-2xl text-lg leading-relaxed">
          Um projeto independente para ajudar estudantes brasileiros a encontrar oportunidades
          acadêmicas e organizar o próprio caminho.
        </p>
      </header>

      <section aria-labelledby="missao" className="mx-auto mt-14 max-w-3xl md:text-center">
        <h2 id="missao" className={heading}>
          Nossa missão
        </h2>
        <p className="mt-4 text-lg leading-relaxed text-text-muted">
          Facilitar o acesso dos estudantes brasileiros a olimpíadas, bolsas, vestibulares e
          programas acadêmicos. Essas informações costumam estar espalhadas em muitos sites e
          editais. Queremos reuni-las de forma clara, para que menos gente perca uma oportunidade
          por não saber que ela existe ou por descobrir tarde demais.
        </p>
      </section>

      <HowItWorks />
      <p className="mt-4 text-sm text-text-muted md:text-center">
        Para publicar e comentar na comunidade é preciso ter 17 anos ou mais.
      </p>

      <section aria-labelledby="selecao" className="mt-16 md:mt-20">
        <h2 id="selecao" className={`${heading} md:text-center`}>
          Como selecionamos as oportunidades
        </h2>
        <ul className="mt-6 grid gap-4 md:mt-8 md:grid-cols-3 md:gap-6">
          {selection.map(({ icon: Icon, title, text }) => (
            <li key={title} className={card}>
              <span className={iconBox}>
                <Icon aria-hidden="true" className="size-6" />
              </span>
              <h3 className="mt-5 text-xl font-bold">{title}</h3>
              <p className="mt-2 leading-relaxed text-text-muted">{text}</p>
            </li>
          ))}
        </ul>
        <p className="mt-4 text-sm text-text-muted md:text-center">
          Prazos e regras podem mudar. Antes de se inscrever, confira sempre o edital.
        </p>
      </section>

      <section
        aria-labelledby="independencia"
        className="mt-16 flex gap-4 rounded-2xl border border-border border-l-4 border-l-accent bg-surface p-6 md:mt-20"
      >
        <Info aria-hidden="true" className="mt-1 size-6 shrink-0" />
        <div>
          <h2 id="independencia" className="text-xl font-bold">
            Independência do projeto
          </h2>
          <p className="mt-2 max-w-prose leading-relaxed">
            O Nexoll é uma iniciativa independente. Não representa oficialmente as instituições
            organizadoras, não faz inscrições e não garante vaga, bolsa ou prêmio.
          </p>
        </div>
      </section>

      <section aria-labelledby="contribua" className="mt-16 md:mt-20">
        <h2 id="contribua" className={`${heading} md:text-center`}>
          Contribua com o projeto
        </h2>
        <div className="mt-6 grid gap-4 md:mt-8 md:grid-cols-2 md:gap-6">
          <div className={`${card} flex flex-col items-start`}>
            <span className={iconBox}>
              <Lightbulb aria-hidden="true" className="size-6" />
            </span>
            <h3 className="mt-5 text-xl font-bold">Sugira uma oportunidade</h3>
            <p className="mt-2 mb-5 leading-relaxed text-text-muted">
              Envie o nome e o link oficial. A sugestão é conferida antes de entrar no catálogo. É
              preciso ter uma conta.
            </p>
            <Link to="/sugerir" className={`${buttonStyles.accent} mt-auto`}>
              Sugerir oportunidade
            </Link>
          </div>
          <div className={`${card} flex flex-col items-start`}>
            <span className={iconBox}>
              <TriangleAlert aria-hidden="true" className="size-6" />
            </span>
            <h3 className="mt-5 text-xl font-bold">Reporte uma informação incorreta</h3>
            <p className="mt-2 mb-5 leading-relaxed text-text-muted">
              Diga qual é a oportunidade, o que está errado e, se puder, mande o link da fonte. Não
              envie documentos nem dados pessoais.
            </p>
            <a
              href={reportLink(
                "Nexoll: informação incorreta",
                "Oportunidade:\nO que está errado:\nLink da fonte (se tiver):\n",
              )}
              className={`${buttonStyles.outline} mt-auto`}
            >
              Reportar por e-mail
            </a>
          </div>
        </div>
        <p className="mt-6 break-words text-text-muted md:text-center">
          Responsável: {responsible}. Contato (provisório): {contactEmail}
        </p>
      </section>
    </>
  );
}
