import { createFileRoute } from "@tanstack/react-router";
import { ComingSoon } from "~/components/ui/ComingSoon";
import { pageHead } from "~/lib/seo";

const title = "Explorar oportunidades";
const description =
  "O catálogo com busca e filtros ainda está sendo preparado. Nenhuma oportunidade foi publicada.";

export const Route = createFileRoute("/explorar")({
  head: () => pageHead(title, description),
  component: Explorar,
});

function Explorar() {
  return <ComingSoon title={title} description={description} />;
}
