import { useRouter } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { buttonStyles } from "~/components/ui/buttonStyles";
import { useAction } from "~/lib/useAction";
import { closeReport, type ReportItem } from "~/server/moderation.functions";
import { DecisionForm } from "./DecisionForm";

export function ReportCard({ item }: { item: ReportItem }) {
  const router = useRouter();
  const action = useAction();
  const close = useServerFn(closeReport);
  const finish = (status: "resolvida" | "descartada") =>
    void action.run(
      () => close({ data: { id: item.id, status } }),
      () => router.invalidate(),
    );

  return (
    <li className="space-y-3 rounded-2xl border border-border bg-surface p-4">
      <p className="break-words">{item.target}</p>
      <p className="font-semibold break-words">Denúncia: {item.reason}</p>
      {item.content && <DecisionForm kind={item.content.kind} id={item.content.id} />}
      <div className="flex flex-wrap gap-3">
        <button type="button" className={buttonStyles.outline} onClick={() => finish("resolvida")}>
          Marcar como resolvida
        </button>
        <button type="button" className={buttonStyles.outline} onClick={() => finish("descartada")}>
          Descartar
        </button>
      </div>
      {action.error && <p role="alert">{action.error}</p>}
    </li>
  );
}
