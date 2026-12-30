import type { ReactNode } from "react";
import { contactEmail, lastUpdate, responsible } from "~/domain/legal";

export function LegalPage({ title, children }: { title: string; children: ReactNode }) {
  return (
    <article className="mx-auto max-w-2xl space-y-4 [&_h2]:pt-4 [&_h2]:text-xl [&_h2]:font-bold [&_ul]:list-disc [&_ul]:pl-5">
      <h1 className="text-3xl font-bold tracking-tight">{title}</h1>
      <p className="rounded-xl bg-surface-muted p-4 font-medium">
        Rascunho. Este texto ainda não passou por revisão jurídica.
      </p>
      <p className="text-sm text-text-muted">Atualizado em {lastUpdate}.</p>
      {children}
      <h2>Contato</h2>
      <p className="break-words">
        Responsável: {responsible}. E-mail (provisório):{" "}
        <a href={`mailto:${contactEmail}`} className="underline">
          {contactEmail}
        </a>
      </p>
    </article>
  );
}
