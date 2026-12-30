import { Link } from "@tanstack/react-router";
import { buttonStyles } from "~/components/ui/buttonStyles";
import type { CatalogSearch } from "~/domain/catalog/filters";

export function Pagination({ search, pages }: { search: CatalogSearch; pages: number }) {
  const page = search.pagina ?? 1;
  if (pages <= 1) return null;
  const to = (target: number): CatalogSearch => {
    const next: CatalogSearch = { ...search, pagina: target };
    if (target === 1) delete next.pagina;
    return next;
  };
  return (
    <nav aria-label="Páginas" className="mt-6 flex items-center justify-between gap-3">
      {page > 1 ? (
        <Link to="/explorar" search={to(page - 1)} className={buttonStyles.outline}>
          Anterior
        </Link>
      ) : (
        <span />
      )}
      <p className="text-sm">
        Página {page} de {pages}
      </p>
      {page < pages ? (
        <Link to="/explorar" search={to(page + 1)} className={buttonStyles.outline}>
          Próxima
        </Link>
      ) : (
        <span />
      )}
    </nav>
  );
}
