export type LinkState = { dates?: string[]; file?: string; failures?: number };
export type Visit =
  { status: "ok"; dates?: string[]; file?: string } | { status: "sumiu" | "erro"; detail: string };
export function datesIn(html: string): string[];
export function compare(
  previous: LinkState | undefined,
  visit: Visit,
): { state: LinkState; note: string; manual?: boolean };
export function catalogNotes(
  edition:
    | {
        registration_deadline: string | null;
        continuous_enrollment: boolean;
        verified_at: string | null;
      }
    | undefined,
  today: string,
): string[];
