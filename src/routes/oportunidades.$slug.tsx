import { reportLink } from "~/domain/legal";
import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { SaveButton } from "~/components/shelf/SaveButton";
import { DetailFacts } from "~/components/catalog/DetailFacts";
import { StatusBadge } from "~/components/catalog/StatusBadge";
import { buttonStyles } from "~/components/ui/buttonStyles";
import { calendarEvents } from "~/domain/catalog/detail";
import { deadlineText, formatDate } from "~/domain/catalog/labels";
import { pageHead } from "~/lib/seo";
import { getOpportunity } from "~/server/catalog.functions";
import { getSavedState } from "~/server/shelf.functions";

export const Route = createFileRoute("/oportunidades/$slug")({
  loader: async ({ params }) => {
    const found = await getOpportunity({ data: params.slug });
    if (!found) throw notFound();
    const shelf = await getSavedState({
      data: { opportunityId: found.detail.id, editionId: found.detail.editionId },
    });
    return { ...found, shelf };
  },
  head: ({ loaderData }) => {
    if (!loaderData) return {};
    const { detail, url } = loaderData;
    const head = pageHead(detail.title, detail.summary);
    return {
      meta: [...head.meta, { property: "og:url", content: url }],
      links: [{ rel: "canonical", href: url }],
    };
  },
  component: Opportunity,
});

function Opportunity() {
  const { detail, shelf } = Route.useLoaderData();
  const closed = detail.status === "encerrado";
  const external = { target: "_blank", rel: "noopener noreferrer" } as const;

  return (
    <article className="mx-auto max-w-3xl space-y-6">
      <Link to="/explorar" search={{}} className="inline-flex min-h-11 items-center underline">
        Voltar ao catálogo
      </Link>
      <header className="space-y-2">
        <StatusBadge status={detail.status} />
        <h1 className="text-3xl font-bold tracking-tight break-words">{detail.title}</h1>
        <p className="text-text-muted">
          {[detail.organizer, detail.category, detail.year && `Edição ${detail.year}`]
            .filter(Boolean)
            .join(" · ")}
        </p>
        <p className="text-lg">{detail.summary}</p>
      </header>

      <div
        className={`rounded-2xl p-5 ${closed ? "border border-border text-text-muted" : "bg-surface-muted"}`}
      >
        <p className="font-semibold">
          {deadlineText(detail.status, detail.deadline, detail.daysLeft, detail.opens)}
        </p>
        {closed && <p>As inscrições desta edição não estão mais abertas.</p>}
        <div className="mt-3 flex flex-wrap gap-3">
          <a
            href={detail.officialUrl}
            {...external}
            className={closed ? buttonStyles.outline : buttonStyles.accent}
          >
            Abrir a página oficial
          </a>
          <SaveButton
            opportunityId={detail.id}
            editionId={detail.editionId}
            slug={detail.slug}
            signedIn={shelf.signedIn}
            saved={shelf.saved}
          />
          {!closed && calendarEvents(detail).length > 0 && (
            <a href={`/calendario/${detail.slug}`} download className={buttonStyles.outline}>
              Adicionar ao calendário
            </a>
          )}
        </div>
      </div>

      <DetailFacts detail={detail} />

      {detail.description && (
        <section aria-labelledby="sobre">
          <h2 id="sobre" className="text-2xl font-bold">
            Sobre
          </h2>
          <p className="mt-2 break-words whitespace-pre-line">{detail.description}</p>
        </section>
      )}
      {detail.requirements.length > 0 && (
        <section aria-labelledby="requisitos">
          <h2 id="requisitos" className="text-2xl font-bold">
            Requisitos
          </h2>
          <ul className="mt-2 list-disc pl-5">
            {detail.requirements.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </section>
      )}
      {detail.stages.length > 0 && (
        <section aria-labelledby="etapas">
          <h2 id="etapas" className="text-2xl font-bold">
            Etapas
          </h2>
          <ol className="mt-2 list-decimal space-y-2 pl-5">
            {detail.stages.map((stage) => (
              <li key={stage.id}>
                <span className="font-semibold">{stage.name}</span>: {formatDate(stage.startsOn)}
                {stage.endsOn &&
                  stage.endsOn !== stage.startsOn &&
                  ` a ${formatDate(stage.endsOn)}`}
                {stage.description && <p className="text-sm">{stage.description}</p>}
              </li>
            ))}
          </ol>
        </section>
      )}

      <footer className="border-t border-border pt-4 text-sm text-text-muted">
        <p>Verificado em: {formatDate(detail.verifiedAt)}</p>
        {detail.sourceUrl && (
          <a
            href={detail.sourceUrl}
            {...external}
            className="inline-flex min-h-11 items-center underline"
          >
            Fonte das informações
          </a>
        )}
        {detail.noticeUrl && (
          <a
            href={detail.noticeUrl}
            {...external}
            className="ml-4 inline-flex min-h-11 items-center underline"
          >
            Edital
          </a>
        )}
        <p>Datas e regras podem mudar. Confirme sempre na página oficial.</p>
        <p>
          <a
            href={reportLink(
              `Nexoll: informação incorreta em ${detail.title}`,
              `Oportunidade: ${detail.title} (/oportunidades/${detail.slug})\nO que está errado:\n`,
            )}
            className="inline-flex min-h-11 items-center underline"
          >
            Reportar informação incorreta
          </a>
        </p>
      </footer>
    </article>
  );
}
