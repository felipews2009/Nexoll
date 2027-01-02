/** Dados exibidos nas páginas legais. Troque aqui quando o contato definitivo existir. */
export const responsible = "Felipe William Silva";
export const contactEmail = "felipews2009@gmail.com";
export const lastUpdate = "30/12/2026";

/** Abre o e-mail já com assunto e texto, para avisar sobre um erro no catálogo. */
export function reportLink(subject: string, body: string) {
  return `mailto:${contactEmail}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}
