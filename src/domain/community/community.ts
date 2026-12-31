import { z } from "zod";

export const postTypeValues = ["pergunta", "dica", "conquista"] as const;
export type PostType = (typeof postTypeValues)[number];
export const postTypeLabels: Record<PostType, string> = {
  pergunta: "Pergunta",
  dica: "Dica",
  conquista: "Conquista",
};

export type ContentStatus = "pendente" | "publicado" | "oculto";
export const contentStatusLabels: Record<ContentStatus, string> = {
  pendente: "Em análise",
  publicado: "Publicado",
  oculto: "Removido",
};

export const feedPageSize = 10;

export type FeedSearch = { tipo?: PostType; pagina?: number };

export function parseFeedSearch(raw: Record<string, unknown>): FeedSearch {
  const result: FeedSearch = {};
  const type = postTypeValues.find((value) => value === raw["tipo"]);
  if (type) result.tipo = type;
  const page = Math.trunc(Number(raw["pagina"]));
  if (page > 1 && page < 10_000) result.pagina = page;
  return result;
}

const id = z.uuid();
const kind = z.enum(["post", "comment"]);
const reason = z
  .string()
  .trim()
  .min(3, "Explique o motivo em pelo menos 3 letras.")
  .max(500, "Use até 500 caracteres.");

export const postSchema = z.object({
  type: z.enum(postTypeValues, "Escolha o tipo."),
  title: z
    .string()
    .trim()
    .min(3, "O título precisa de pelo menos 3 letras.")
    .max(140, "Use até 140 caracteres no título."),
  body: z.string().trim().min(1, "Escreva o texto.").max(2000, "Use até 2000 caracteres."),
});
export const commentSchema = z.object({
  postId: id,
  body: z.string().trim().min(1, "Escreva o comentário.").max(1000, "Use até 1000 caracteres."),
});
export const reactionSchema = z.object({ postId: id, on: z.boolean() });
export const reportSchema = z.object({
  kind: z.enum(["post", "comment", "profile"]),
  id,
  reason,
});
export const contentSchema = z.object({ kind, id });
export const moderateSchema = z.object({
  kind,
  id,
  action: z.enum(["publicado", "oculto"]),
  reason,
  seen: z.string().min(1).max(40),
});
export const closeReportSchema = z.object({ id, status: z.enum(["resolvida", "descartada"]) });
export const appealSchema = z.object({
  logId: id,
  message: z.string().trim().min(3, "Explique o motivo do recurso.").max(1000),
});
