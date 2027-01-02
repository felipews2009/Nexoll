import { z } from "zod";

/** O que a pessoa escolhe para cada oportunidade salva. */
export const shelfStatuses = [
  "interesse",
  "quero_participar",
  "inscrito",
  "em_preparacao",
  "concluido",
  "nao_participar",
] as const;
export type ShelfStatus = (typeof shelfStatuses)[number];
export const progressLabels: Record<ShelfStatus, string> = {
  interesse: "Tenho interesse",
  quero_participar: "Quero participar",
  inscrito: "Inscrito",
  em_preparacao: "Em preparação",
  concluido: "Concluído",
  nao_participar: "Não vou participar",
};

/** Seções da estante, cada uma reunindo um ou mais status. */
export const shelfGroups = ["radar", "andamento", "conquistas", "fora"] as const;
export type ShelfGroup = (typeof shelfGroups)[number];
export const groupLabels: Record<ShelfGroup, string> = {
  radar: "Radar",
  andamento: "Em andamento",
  conquistas: "Sala de troféus",
  fora: "Fora dos planos",
};
const groups: Record<ShelfStatus, ShelfGroup> = {
  interesse: "radar",
  quero_participar: "radar",
  inscrito: "andamento",
  em_preparacao: "andamento",
  concluido: "conquistas",
  nao_participar: "fora",
};
export const groupOf = (status: ShelfStatus) => groups[status];

const id = z.uuid();
export const idSchema = z.object({ id });

export const saveSchema = z.object({ opportunityId: id, editionId: id.nullable() });

export const statusSchema = z.object({ id, status: z.enum(shelfStatuses) });

/** Dados do troféu. Resultado e ano andam juntos. */
export const entrySchema = z
  .object({
    id,
    result: z.string().trim().max(60, "Use até 60 caracteres no resultado."),
    year: z.string().trim(),
    certificateUrl: z
      .string()
      .trim()
      .max(500, "Link muito longo.")
      .refine(
        (v) => v === "" || /^https?:\/\/\S+$/i.test(v),
        "O link precisa começar com https://.",
      ),
  })
  .superRefine((value, ctx) => {
    const year = Number(value.year);
    const validYear = Number.isInteger(year) && year >= 1990 && year <= 2100;
    if (value.year && !validYear)
      ctx.addIssue({ code: "custom", message: "Informe um ano válido." });
    if (Boolean(value.result) !== Boolean(value.year)) {
      ctx.addIssue({ code: "custom", message: "Para a sala de troféus, informe resultado e ano." });
    }
  });

const collectionName = z
  .string()
  .trim()
  .min(1, "Dê um nome à coleção.")
  .max(60, "Use até 60 caracteres no nome.");
export const collectionSchema = z.object({ name: collectionName });
export const renameSchema = z.object({ id, name: collectionName });
export const membershipSchema = z.object({ collectionId: id, entryId: id, on: z.boolean() });

export const goalSchema = z.object({
  title: z.string().trim().min(1, "Escreva a meta.").max(180, "Use até 180 caracteres."),
});
export const goalToggleSchema = z.object({ id, completed: z.boolean() });
export const applauseSchema = z.object({ entryId: id, on: z.boolean() });
export const followSchema = z.object({ profileId: id, on: z.boolean() });
