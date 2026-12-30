import { createFileRoute, Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { ActionForm } from "~/components/community/ActionForm";
import { DeleteButton } from "~/components/community/DeleteButton";
import { TextArea } from "~/components/ui/TextArea";
import { contentStatusLabels } from "~/domain/community/community";
import { requireViewer } from "~/lib/requireViewer";
import { pageHead } from "~/lib/seo";
import { appeal, getMyContent } from "~/server/my-content.functions";

export const Route = createFileRoute("/minhas-publicacoes")({
  loader: async () => {
    await requireViewer("/minhas-publicacoes");
    return getMyContent();
  },
  head: () => pageHead("Minhas publicações", "Situação do que você enviou à comunidade."),
  component: MyContent,
});

function MyContent() {
  const items = Route.useLoaderData();
  const send = useServerFn(appeal);
  return (
    <div className="mx-auto max-w-2xl space-y-4">
      <h1 className="text-3xl font-bold tracking-tight">Minhas publicações</h1>
      <Link to="/comunidade" className="inline-flex min-h-11 items-center underline">
        Voltar à comunidade
      </Link>
      {items.length === 0 && <p>Você ainda não enviou nada.</p>}
      <ul className="space-y-3">
        {items.map((item) => (
          <li key={item.id} className="space-y-2 rounded-2xl border border-border bg-surface p-4">
            <p className="text-sm font-semibold">
              {item.kind === "post" ? "Publicação" : "Comentário"} ·{" "}
              {contentStatusLabels[item.status]}
            </p>
            <p className="break-words">{item.text}</p>
            {item.status === "oculto" && item.decision && (
              <>
                <p>Motivo da remoção: {item.decision.reason}</p>
                {item.decision.appealed ? (
                  <p>Recurso enviado. Aguarde a análise.</p>
                ) : (
                  <ActionForm
                    submitLabel="Pedir revisão"
                    successMessage="Recurso enviado."
                    action={(data) => send({ data: { logId: item.decision?.logId, ...data } })}
                  >
                    <TextArea label="Por que rever?" name="message" maxLength={1000} required />
                  </ActionForm>
                )}
              </>
            )}
            <DeleteButton kind={item.kind} id={item.id} />
          </li>
        ))}
      </ul>
    </div>
  );
}
