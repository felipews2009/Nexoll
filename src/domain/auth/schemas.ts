import { z } from "zod";
import { states } from "~/domain/states";
import { areas } from "~/domain/taxonomy";
import { ageRanges } from "./age";

const email = z.string().trim().pipe(z.email("Informe um e-mail válido."));

const newPassword = z
  .string()
  .min(8, "A senha precisa ter pelo menos 8 caracteres.")
  .max(72, "A senha pode ter no máximo 72 caracteres.")
  .regex(/[A-Za-z]/, "A senha precisa ter pelo menos uma letra.")
  .regex(/[0-9]/, "A senha precisa ter pelo menos um número.");

export const signUpSchema = z.object({
  email,
  password: newPassword,
  ageRange: z.enum(ageRanges, "Escolha a sua faixa de idade."),
  next: z.string().optional(),
});

export const signInSchema = z.object({
  email,
  password: z.string().min(1, "Informe a senha.").max(72, "E-mail ou senha incorretos."),
  next: z.string().optional(),
});

export const emailSchema = z.object({ email });
export const passwordSchema = z.object({ password: newPassword });
export const ageSchema = z.object({ ageRange: z.enum(ageRanges, "Escolha a sua faixa de idade.") });

const text = (max: number, label: string) =>
  z.string().trim().max(max, `${label}: no máximo ${max} caracteres.`);

export const profileSchema = z.object({
  username: z
    .string()
    .trim()
    .toLowerCase()
    .regex(/^[a-z0-9_]{3,40}$/, "Use de 3 a 40 letras minúsculas sem acento, números ou _.")
    .refine((value) => !value.startsWith("demo_"), "Nomes iniciados em demo_ são reservados."),
  displayName: text(80, "Nome").min(1, "Informe um nome."),
  school: text(120, "Escola"),
  state: z.union([z.literal(""), z.enum(states)], "Escolha um estado da lista."),
  grade: text(80, "Série"),
  bio: text(300, "Sobre você"),
  interests: z.array(z.enum(areas)).max(10),
  isPublic: z.boolean(),
});

export type ProfileInput = z.input<typeof profileSchema>;
