/** Contas de calendário em UTC sobre datas "AAAA-MM-DD", sem depender do fuso do aparelho. */
const pattern = /^(\d{4})-(0[1-9]|1[0-2])$/;

export function parseMonth(value: unknown, today: string) {
  return typeof value === "string" && pattern.test(value) ? value : today.slice(0, 7);
}

export function shiftMonth(month: string, by: number) {
  const [year, number] = month.split("-").map(Number) as [number, number];
  return new Date(Date.UTC(year, number - 1 + by, 1)).toISOString().slice(0, 7);
}

export function monthLabel(month: string) {
  const text = new Intl.DateTimeFormat("pt-BR", {
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(`${month}-01T00:00:00Z`));
  return text.charAt(0).toUpperCase() + text.slice(1);
}

/** Semanas começando no domingo; null preenche os dias de outros meses. */
export function monthWeeks(month: string) {
  const [year, number] = month.split("-").map(Number) as [number, number];
  const offset = new Date(Date.UTC(year, number - 1, 1)).getUTCDay();
  const length = new Date(Date.UTC(year, number, 0)).getUTCDate();
  const cells: (number | null)[] = [
    ...Array<null>(offset).fill(null),
    ...Array.from({ length }, (_, index) => index + 1),
  ];
  while (cells.length % 7) cells.push(null);
  return Array.from({ length: cells.length / 7 }, (_, week) => cells.slice(week * 7, week * 7 + 7));
}

export function todaySaoPaulo(now: Date) {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "America/Sao_Paulo" }).format(now);
}
