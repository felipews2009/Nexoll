import type { Database } from "~/lib/database.types";
import type { Area, Category } from "~/domain/taxonomy";
import type { Fee, Modality, Status } from "./labels";

type Row = Database["public"]["Views"]["catalog_view"]["Row"];

export type CatalogItem = {
  id: string;
  slug: string;
  title: string;
  organizer: string;
  category: Category;
  summary: string;
  areas: Area[];
  modality: Modality;
  fee: Fee;
  feeAmount: number | null;
  levels: string[];
  verifiedAt: string | null;
  status: Status;
  opens: string | null;
  deadline: string | null;
  daysLeft: number | null;
};

export function toItem(row: Row): CatalogItem {
  return {
    id: row.id ?? "",
    slug: row.slug ?? "",
    title: row.title ?? "",
    organizer: row.organizer ?? "",
    category: row.category ?? "Competições",
    summary: row.summary ?? "",
    areas: row.areas ?? [],
    modality: row.modality ?? "a_confirmar",
    fee: row.fee_type ?? "a_confirmar",
    feeAmount: row.fee_amount,
    levels: row.levels ?? [],
    verifiedAt: row.verified_at,
    status: row.status ?? "a_confirmar",
    opens: row.registration_opens_at,
    deadline: row.registration_deadline,
    daysLeft: row.days_left,
  };
}
