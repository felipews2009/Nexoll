import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { OpportunityForm } from "~/components/admin/OpportunityForm";
import { requireAdmin } from "~/lib/requireAdmin";
import { pageHead } from "~/lib/seo";
import { getRecord } from "~/server/admin.functions";

export const Route = createFileRoute("/admin/editar/$slug")({
  loader: async ({ params }) => {
    await requireAdmin("/admin");
    const values = await getRecord({ data: params.slug });
    if (!values) throw notFound();
    return values;
  },
  head: () => pageHead("Editar oportunidade", "Gestão do catálogo."),
  component: Edit,
});

function Edit() {
  const values = Route.useLoaderData();
  return (
    <div className="mx-auto max-w-2xl space-y-4">
      <Link to="/admin" className="inline-flex min-h-11 items-center underline">
        Voltar
      </Link>
      <h1 className="text-3xl font-bold tracking-tight">Editar oportunidade</h1>
      <OpportunityForm key={values["slug"]} values={values} />
    </div>
  );
}
