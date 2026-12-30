import { redirect } from "@tanstack/react-router";
import { getViewer } from "~/server/viewer.functions";

/** Guarda de rota. A proteção dos dados em si é do servidor e do RLS. */
export async function requireViewer(next: string) {
  const viewer = await getViewer();
  if (viewer.status !== "logado") throw redirect({ to: "/auth", search: { next } });
  return viewer;
}
