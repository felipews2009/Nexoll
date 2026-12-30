/** Só a faixa é guardada; nunca a data de nascimento. */
export const ageRanges = ["ate_12", "de_13_a_15", "16", "17", "18_mais"] as const;
export type AgeRange = (typeof ageRanges)[number];

export const ageRangeLabels: Record<AgeRange, string> = {
  ate_12: "12 anos ou menos",
  de_13_a_15: "13 a 15 anos",
  "16": "16 anos",
  "17": "17 anos",
  "18_mais": "18 anos ou mais",
};

export const underMinimumAgeMessage =
  "O Nexoll ainda não cria contas para quem tem 12 anos ou menos. Você pode usar o catálogo à vontade, sem conta.";

/** Mesma regra da função can_participate() no banco. */
export function canParticipate(age: AgeRange | null) {
  return age === "17" || age === "18_mais";
}
