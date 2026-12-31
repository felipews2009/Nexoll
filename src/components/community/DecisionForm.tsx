import { useRouter } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useState } from "react";
import { buttonStyles } from "~/components/ui/buttonStyles";
import { TextArea } from "~/components/ui/TextArea";
import { useAction } from "~/lib/useAction";
import { moderate } from "~/server/moderation.functions";

/** Aprovar ou remover. O motivo fica registrado e o autor vê o da remoção. */
type Props = { kind: "post" | "comment"; id: string; seen: string };

export function DecisionForm({ kind, id, seen }: Props) {
  const router = useRouter();
  const action = useAction();
  const decide = useServerFn(moderate);
  const [reason, setReason] = useState("");

  function send(choice: "publicado" | "oculto") {
    const text = choice === "publicado" && !reason.trim() ? "Aprovado" : reason;
    void action.run(
      () => decide({ data: { kind, id, action: choice, reason: text, seen } }),
      () => router.invalidate(),
    );
  }

  return (
    <div className="space-y-2">
      <TextArea
        label="Motivo (obrigatório para remover)"
        value={reason}
        maxLength={500}
        onChange={(event) => setReason(event.target.value)}
      />
      <div className="flex flex-wrap gap-3">
        <button
          type="button"
          disabled={action.pending}
          className={buttonStyles.primary}
          onClick={() => send("publicado")}
        >
          Aprovar
        </button>
        <button
          type="button"
          disabled={action.pending}
          className={buttonStyles.outline}
          onClick={() => send("oculto")}
        >
          Remover
        </button>
      </div>
      {action.error && <p role="alert">{action.error}</p>}
    </div>
  );
}
