import { createFileRoute } from "@tanstack/react-router";
import { ComingSoon } from "~/components/ui/ComingSoon";
import { requireViewer } from "~/lib/requireViewer";
import { pageHead } from "~/lib/seo";

const title = "Minha estante";
const description =
  "Sua conta já funciona. Salvar oportunidades, metas e conquistas chega numa próxima etapa.";

export const Route = createFileRoute("/estante")({
  loader: async () => {
    await requireViewer("/estante");
  },
  head: () => pageHead(title, description),
  component: Estante,
});

function Estante() {
  return <ComingSoon title={title} description={description} />;
}
