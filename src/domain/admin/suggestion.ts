import { z } from "zod";
import { areas, categories } from "~/domain/taxonomy";

export const suggestionSchema = z.object({
  title: z.string().trim().min(3, "O nome precisa de pelo menos 3 letras.").max(160),
  officialUrl: z
    .string()
    .trim()
    .max(500)
    .regex(/^https?:\/\/\S+\.\S+$/i, "Informe o link oficial, começando com https://."),
  category: z.enum(categories, "Escolha a categoria."),
  areas: z.array(z.enum(areas)).min(1, "Escolha ao menos uma área."),
  deadline: z.union([z.literal(""), z.iso.date("Data inválida.")]).default(""),
  description: z.string().trim().min(15, "Descreva com pelo menos 15 letras.").max(5000),
});
