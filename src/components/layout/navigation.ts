import { BookOpen, Compass, House, Shield, Users } from "lucide-react";
import type { StaffRole } from "~/domain/auth/viewer";

export const navigation = [
  { to: "/", label: "Início", Icon: House },
  { to: "/explorar", label: "Explorar", Icon: Compass },
  { to: "/estante", label: "Estante", Icon: BookOpen },
  { to: "/comunidade", label: "Comunidade", Icon: Users },
] as const;

/** Quem modera ou administra ganha um item a mais. A proteção é do servidor, não do menu. */
export function navigationFor(role: StaffRole, signedIn: boolean) {
  // Sem conta, "Estante" abre a demonstração em vez de pedir login.
  const items = navigation.map((item) =>
    !signedIn && item.to === "/estante" ? { ...item, to: "/estante/demonstracao" as const } : item,
  );
  if (!role) return items;
  const to = role === "admin" ? "/admin" : "/admin/moderacao";
  return [...items, { to, label: "Admin", Icon: Shield } as const];
}
