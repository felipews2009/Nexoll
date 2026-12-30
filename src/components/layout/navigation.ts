import { BookOpen, Compass, House, Users } from "lucide-react";

export const navigation = [
  { to: "/", label: "Início", Icon: House },
  { to: "/explorar", label: "Explorar", Icon: Compass },
  { to: "/estante", label: "Estante", Icon: BookOpen },
  { to: "/comunidade", label: "Comunidade", Icon: Users },
] as const;
