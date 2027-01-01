import { BookOpen, Compass, House, Shield, Users } from "lucide-react";
import type { StaffRole } from "~/domain/auth/viewer";

export const navigation = [
  { to: "/", label: "Início", Icon: House },
  { to: "/explorar", label: "Explorar", Icon: Compass },
  { to: "/estante", label: "Estante", Icon: BookOpen },
  { to: "/comunidade", label: "Comunidade", Icon: Users },
] as const;

/** Quem modera ou administra ganha um item a mais. A proteção é do servidor, não do menu. */
export function navigationFor(role: StaffRole) {
  if (!role) return navigation;
  const to = role === "admin" ? "/admin" : "/admin/moderacao";
  return [...navigation, { to, label: "Admin", Icon: Shield } as const];
}
