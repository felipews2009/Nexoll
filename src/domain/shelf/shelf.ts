import { z } from "zod";

export const shelfStages = ["radar", "andamento", "conquistas"] as const;
export type ShelfStage = (typeof shelfStages)[number];
export const stageLabels: Record<ShelfStage, string> = {
  radar: "Radar",
  andamento: "Em andamento",
  conquistas: "Sala de troféus",
};

const id = z.uuid();
export const idSchema = z.object({ id });

export const saveSchema = z.object({ opportunityId: id, editionId: id.nullable() });

export const entrySchema = z
  .object({
    id,
    stage: z.enum(shelfStages),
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
    if (value.stage === "conquistas" && (!value.result || !value.year)) {
      ctx.addIssue({ code: "custom", message: "Para a sala de troféus, informe resultado e ano." });
    }
  });

export const goalSchema = z.object({
  title: z.string().trim().min(1, "Escreva a meta.").max(180, "Use até 180 caracteres."),
});
export const goalToggleSchema = z.object({ id, completed: z.boolean() });
export const applauseSchema = z.object({ entryId: id, on: z.boolean() });
export const followSchema = z.object({ profileId: id, on: z.boolean() });
