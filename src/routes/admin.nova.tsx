import { createFileRoute, Link } from "@tanstack/react-router";
import { OpportunityForm } from "~/components/admin/OpportunityForm";
import { requireAdmin } from "~/lib/requireAdmin";
import { pageHead } from "~/lib/seo";

export const Route = createFileRoute("/admin/nova")({
  loader: async () => {
    await requireAdmin("/admin/nova");
  },
  head: () => pageHead("Nova oportunidade", "Gestão do catálogo."),
  component: () => (
    <div className="mx-auto max-w-2xl space-y-4">
      <Link to="/admin" className="inline-flex min-h-11 items-center underline">
        Voltar
      </Link>
      <h1 className="text-3xl font-bold tracking-tight">Nova oportunidade</h1>
      <OpportunityForm values={{}} />
    </div>
  ),
});
