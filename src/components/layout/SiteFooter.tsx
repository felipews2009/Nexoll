import { Link } from "@tanstack/react-router";

const pages = [
  { to: "/sobre", label: "Sobre o Nexoll" },
  { to: "/termos", label: "Termos de uso" },
  { to: "/privacidade", label: "Privacidade" },
  { to: "/regras", label: "Regras da comunidade" },
] as const;

export function SiteFooter() {
  return (
    <footer className="border-t border-border">
      <div className="mx-auto max-w-6xl px-4 py-6 text-sm text-text-muted">
        <p>Nexoll. Confira sempre o edital no site oficial de cada oportunidade.</p>
        <nav aria-label="Institucional" className="flex flex-wrap gap-x-4">
          {pages.map((page) => (
            <Link
              key={page.to}
              to={page.to}
              className="inline-flex min-h-11 items-center underline"
            >
              {page.label}
            </Link>
          ))}
        </nav>
      </div>
    </footer>
  );
}
