import { Link } from "@tanstack/react-router";
import { buttonStyles } from "~/components/ui/buttonStyles";

const pages = [
  { to: "/admin", label: "Oportunidades e sugestões", adminOnly: true },
  { to: "/admin/publicacoes", label: "Publicações", adminOnly: false },
  { to: "/admin/usuarios", label: "Usuários", adminOnly: true },
  { to: "/admin/moderacao", label: "Moderação", adminOnly: false },
] as const;

export function AdminNav({ admin = true }: { admin?: boolean }) {
  return (
    <nav aria-label="Administração" className="flex flex-wrap gap-2">
      {pages
        .filter((page) => admin || !page.adminOnly)
        .map(({ to, label }) => (
          <Link
            key={to}
            to={to}
            activeOptions={{ exact: true, includeSearch: false }}
            className={`${buttonStyles.outline} aria-[current=page]:bg-surface-muted aria-[current=page]:underline`}
          >
            {label}
          </Link>
        ))}
    </nav>
  );
}
