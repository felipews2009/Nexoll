import {
  ageText,
  enrolledByLabels,
  schoolTypeLabels,
  scopeLabels,
  type Detail,
} from "~/domain/catalog/detail";
import {
  feeLabels,
  formatDate,
  levelLabels,
  modalityLabels,
  unconfirmed,
} from "~/domain/catalog/labels";
import type { Level } from "~/domain/taxonomy";

function examText(detail: Detail) {
  if (!detail.examStart) return unconfirmed;
  const start = formatDate(detail.examStart);
  return detail.examEnd && detail.examEnd !== detail.examStart
    ? `${start} a ${formatDate(detail.examEnd)}`
    : start;
}

function feeText(detail: Detail) {
  const label = feeLabels[detail.fee];
  if (detail.feeAmount === null) return label;
  return `${label} (R$ ${detail.feeAmount.toFixed(2).replace(".", ",")})`;
}

export function DetailFacts({ detail }: { detail: Detail }) {
  const facts: [string, string][] = [
    ["Inscrições abrem", formatDate(detail.opens)],
    ["Prazo de inscrição", formatDate(detail.deadline)],
    ["Prova", examText(detail)],
    ["Resultado", formatDate(detail.results)],
    ["Taxa", feeText(detail)],
    ["Modalidade", modalityLabels[detail.modality]],
    ["Abrangência", detail.scope ? (scopeLabels[detail.scope] ?? detail.scope) : unconfirmed],
    [
      "Estados",
      detail.states.join(", ") || (detail.scope === "nacional" ? "Todo o Brasil" : unconfirmed),
    ],
    [
      "Escolaridade",
      detail.levels.map((level) => levelLabels[level as Level] ?? level).join(", ") || unconfirmed,
    ],
    ["Idade", ageText(detail.ageMin, detail.ageMax)],
    ["Tipo de escola", schoolTypeLabels[detail.schoolType] ?? unconfirmed],
    ["Quem inscreve", enrolledByLabels[detail.enrolledBy] ?? unconfirmed],
  ];
  return (
    <dl className="grid gap-x-6 gap-y-4 rounded-2xl border border-border bg-surface p-5 sm:grid-cols-2">
      {facts.map(([term, value]) => (
        <div key={term}>
          <dt className="text-sm text-text-muted">{term}</dt>
          <dd className="font-medium break-words">{value}</dd>
        </div>
      ))}
    </dl>
  );
}
