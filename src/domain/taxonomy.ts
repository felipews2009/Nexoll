/** Fonte única da taxonomia: alimenta home, filtros e (na etapa 2) o banco. */
export const categories = [
  "Olimpíadas Científicas",
  "Vestibulares",
  "Escolas/Bolsas",
  "Intercâmbio/Programas",
  "Cursos/IC",
  "Competições",
] as const;

export const areas = [
  "Exatas",
  "Humanas",
  "Biológicas",
  "Linguagens",
  "Tecnologia",
  "Multidisciplinar",
] as const;

export const levels = [
  "fundamental_1",
  "fundamental_2",
  "medio_1",
  "medio_2",
  "medio_3",
  "tecnico",
  "pre_vestibular",
  "superior",
] as const;

export type Category = (typeof categories)[number];
export type Area = (typeof areas)[number];
export type Level = (typeof levels)[number];
