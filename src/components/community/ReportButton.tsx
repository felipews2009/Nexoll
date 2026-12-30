import { useServerFn } from "@tanstack/react-start";
import { TextArea } from "~/components/ui/TextArea";
import { report } from "~/server/community.functions";
import { ActionForm } from "./ActionForm";

type Props = { kind: "post" | "comment" | "profile"; id: string; label: string };

export function ReportButton({ kind, id, label }: Props) {
  const send = useServerFn(report);
  return (
    <details>
      <summary className="flex min-h-11 cursor-pointer items-center text-sm underline">
        {label}
      </summary>
      <ActionForm
        submitLabel="Enviar denúncia"
        successMessage="Denúncia enviada. A moderação vai analisar."
        action={(data) => send({ data: { kind, id, ...data } })}
      >
        <TextArea label="Motivo da denúncia" name="reason" maxLength={500} required />
      </ActionForm>
    </details>
  );
}
