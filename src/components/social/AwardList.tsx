import { Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import type { Award } from "~/server/public-profile.functions";
import { setApplause } from "~/server/social.functions";
import { ToggleButton } from "./ToggleButton";

export function AwardList({ awards, canReact }: { awards: Award[]; canReact: boolean }) {
  const applaud = useServerFn(setApplause);
  if (!awards.length) return null;
  return (
    <section aria-labelledby="trofeus">
      <h2 id="trofeus" className="text-2xl font-bold">
        Sala de troféus
      </h2>
      <p className="text-sm text-text-muted">Informado pelo estudante. O Nexoll não verifica.</p>
      <ul className="mt-3 space-y-3">
        {awards.map((award) => (
          <li key={award.id} className="space-y-2 rounded-2xl border border-border bg-surface p-4">
            <p className="font-bold break-words">
              {award.result} ({award.year})
            </p>
            {award.slug ? (
              <Link
                to="/oportunidades/$slug"
                params={{ slug: award.slug }}
                className="inline-flex min-h-11 items-center underline"
              >
                {award.title}
              </Link>
            ) : (
              <p>{award.title}</p>
            )}
            {award.certificateUrl && (
              <p>
                <a
                  href={award.certificateUrl}
                  target="_blank"
                  rel="noopener noreferrer nofollow ugc"
                  className="inline-flex min-h-11 items-center underline"
                >
                  Ver certificado (link externo)
                </a>
              </p>
            )}
            <p className="text-sm">
              {award.applause === 1 ? "1 aplauso" : `${award.applause} aplausos`}
            </p>
            {canReact && (
              <ToggleButton
                pressed={award.applauded}
                label="Aplaudir"
                pressedLabel="Aplaudido (desfazer)"
                action={(on) => applaud({ data: { entryId: award.id, on } })}
              />
            )}
          </li>
        ))}
      </ul>
    </section>
  );
}
