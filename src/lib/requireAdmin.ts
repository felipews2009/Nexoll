import { notFound } from "@tanstack/react-router";
import { getDashboard } from "~/server/admin.functions";
import { requireViewer } from "./requireViewer";

/** Quem não é admin recebe "não encontrado". A proteção dos dados é do servidor e do RLS. */
export async function requireAdmin(next: string) {
  await requireViewer(next);
  const dashboard = await getDashboard();
  if (!dashboard) throw notFound();
  return dashboard;
}
