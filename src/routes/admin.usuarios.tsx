import { createFileRoute, Link, notFound, useNavigate } from "@tanstack/react-router";
import type { FormEvent } from "react";
import { AdminNav } from "~/components/admin/AdminNav";
import { UserCard } from "~/components/admin/UserCard";
import { buttonStyles } from "~/components/ui/buttonStyles";
import { TextField } from "~/components/ui/TextField";
import { requireViewer } from "~/lib/requireViewer";
import { pageHead } from "~/lib/seo";
import { getUsers, managePageSize } from "~/server/manage.functions";

type Search = { q?: string; pagina?: number };

export const Route = createFileRoute("/admin/usuarios")({
  validateSearch: (input: Record<string, unknown>): Search => {
    const page = Number(input["pagina"]);
    const q = String(input["q"] ?? "").slice(0, 80);
    return {
      ...(q ? { q } : {}),
      ...(Number.isInteger(page) && page > 1 ? { pagina: page } : {}),
    };
  },
  loaderDeps: ({ search }) => search,
  loader: async ({ deps }) => {
    await requireViewer("/admin/usuarios");
    const page = await getUsers({ data: { q: deps.q ?? "", pagina: deps.pagina ?? 1 } });
    if (!page) throw notFound();
    return page;
  },
  head: () => pageHead("Usuários", "Contas do Nexoll."),
  component: Users,
});

function Users() {
  const { users, total } = Route.useLoaderData();
  const search = Route.useSearch();
  const navigate = useNavigate();
  const page = search.pagina ?? 1;
  const base: Search = search.q ? { q: search.q } : {};
  function find(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const q = String(new FormData(event.currentTarget).get("q") ?? "").trim();
    void navigate({ to: "/admin/usuarios", search: q ? { q } : {} });
  }
  return (
    <div className="mx-auto max-w-2xl space-y-5">
      <h1 className="text-3xl font-bold tracking-tight">Usuários</h1>
      <AdminNav />
      <form onSubmit={find} className="space-y-2">
        <TextField label="Buscar por nome" name="q" defaultValue={search.q ?? ""} />
        <button type="submit" className={buttonStyles.primary}>
          Buscar
        </button>
      </form>
      <p>{total === 1 ? "1 conta" : `${total} contas`}</p>
      <ul className="space-y-3">
        {users.map((user) => (
          <UserCard key={user.id} user={user} />
        ))}
      </ul>
      <nav aria-label="Páginas" className="flex justify-between gap-3">
        {page > 1 ? (
          <Link
            to="/admin/usuarios"
            search={{ ...base, pagina: page - 1 }}
            className={buttonStyles.outline}
          >
            Anterior
          </Link>
        ) : (
          <span />
        )}
        {page * managePageSize < total && (
          <Link
            to="/admin/usuarios"
            search={{ ...base, pagina: page + 1 }}
            className={buttonStyles.outline}
          >
            Próxima
          </Link>
        )}
      </nav>
    </div>
  );
}
