import { createFileRoute } from "@tanstack/react-router";
import { ComingSoon } from "~/components/ui/ComingSoon";
import { pageHead } from "~/lib/seo";

const title = "Comunidade";
const description =
  "Dicas, perguntas e conquistas entre estudantes, com moderação antes de publicar.";

export const Route = createFileRoute("/comunidade")({
  head: () => pageHead(title, description),
  component: Comunidade,
});

function Comunidade() {
  return <ComingSoon title={title} description={description} />;
}
