import { z } from "zod";
import { fees, modalities } from "~/domain/catalog/labels";
import { states } from "~/domain/states";
import { areas, categories, levels } from "~/domain/taxonomy";

/** Formato único do formulário de edição e do importador. Vazio significa "a confirmar". */
const blank = (value: unknown) => (value === "" || value === null ? undefined : value);
const optional = <S extends z.ZodType>(schema: S) => z.preprocess(blank, schema.optional());

const url = z
  .string()
  .trim()
  .max(500)
  .regex(/^https?:\/\/[^/\s]+\.[^\s]+$/i, "link inválido");
const date = z.iso.date("data deve ser AAAA-MM-DD");
const integer = (min: number, max: number) => z.coerce.number().int().min(min).max(max);

export const editionSchema = z
  .object({
    year: integer(2000, 2100),
    sourceUrl: optional(url),
    editalUrl: optional(url),
    modality: optional(z.enum(modalities)),
    scope: optional(z.enum(["nacional", "regional", "estadual", "municipal", "internacional"])),
    states: z.array(z.enum(states)).default([]),
    levels: z.array(z.enum(levels)).default([]),
    ageMin: optional(integer(0, 120)),
    ageMax: optional(integer(0, 120)),
    schoolType: optional(z.enum(["publica", "privada", "qualquer", "a_confirmar"])),
    enrolledBy: optional(z.enum(["estudante", "escola", "ambos", "a_confirmar"])),
    requirements: z.array(z.string().trim().min(1).max(300)).default([]),
    feeType: optional(z.enum(fees)),
    feeAmount: optional(z.coerce.number().min(0).max(1_000_000)),
    opens: optional(date),
    deadline: optional(date),
    examStart: optional(date),
    examEnd: optional(date),
    results: optional(date),
    continuous: z.boolean().default(false),
    verifiedAt: optional(date),
  })
  .refine((e) => !e.opens || !e.deadline || e.opens <= e.deadline, "abertura depois do prazo")
  .refine(
    (e) => !e.examStart || !e.examEnd || e.examStart <= e.examEnd,
    "prova termina antes de começar",
  )
  .refine(
    (e) => e.ageMin === undefined || e.ageMax === undefined || e.ageMin <= e.ageMax,
    "idades invertidas",
  );

export const recordSchema = z
  .object({
    slug: z
      .string()
      .trim()
      .max(80)
      .regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, "use letras minúsculas, números e hífen"),
    title: z.string().trim().min(3).max(160),
    acronym: z.string().trim().max(20).default(""),
    organizer: z.string().trim().min(2).max(160),
    category: z.enum(categories),
    areas: z.array(z.enum(areas)).min(1, "escolha ao menos uma área"),
    summary: z.string().trim().min(1).max(200),
    description: z.string().trim().max(10_000).default(""),
    officialUrl: url,
    tags: z.array(z.string().trim().min(1).max(40)).default([]),
    published: z.boolean().default(false),
    edition: editionSchema.nullable().default(null),
  })
  .refine(
    (r) => !r.published || !r.edition || Boolean(r.edition.sourceUrl),
    "para publicar, informe o link da fonte",
  );

export type OpportunityRecord = z.output<typeof recordSchema>;

export function slugify(title: string) {
  return title
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .slice(0, 80)
    .replace(/^-+|-+$/g, "");
}

export function issueText(error: z.ZodError) {
  return error.issues
    .slice(0, 3)
    .map((issue) => `${issue.path.join(".") || "registro"}: ${issue.message}`)
    .join("; ");
}
