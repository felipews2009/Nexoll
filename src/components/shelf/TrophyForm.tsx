import { useRouter } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { Form } from "~/components/ui/Form";
import { TextField } from "~/components/ui/TextField";
import { useAction } from "~/lib/useAction";
import { updateEntry, type ShelfEntry } from "~/server/shelf.functions";

export function TrophyForm({ entry }: { entry: ShelfEntry }) {
  const router = useRouter();
  const saving = useAction();
  const update = useServerFn(updateEntry);
  const complete = Boolean(entry.result && entry.year);

  return (
    <div>
      <p className="text-sm">
        {complete
          ? `${entry.result} (${entry.year})`
          : "Informe resultado e ano para virar troféu no seu perfil público."}
      </p>
      <details>
        <summary className="flex min-h-11 cursor-pointer items-center font-semibold">
          Resultado e certificado
        </summary>
        <Form
          submitLabel="Salvar resultado"
          {...saving}
          onSubmit={(form) =>
            void saving.run(
              () => update({ data: { id: entry.id, ...Object.fromEntries(form) } }),
              async () => {
                await router.invalidate();
                return "Salvo.";
              },
            )
          }
        >
          <TextField
            label="Resultado"
            name="result"
            maxLength={60}
            defaultValue={entry.result}
            hint="Ex.: medalha de bronze."
          />
          <TextField
            label="Ano"
            name="year"
            inputMode="numeric"
            maxLength={4}
            defaultValue={entry.year ?? ""}
          />
          <TextField
            label="Link do certificado (opcional)"
            name="certificateUrl"
            type="url"
            maxLength={500}
            defaultValue={entry.certificateUrl}
            hint="Aparece no seu perfil se ele for público. Não use link que mostre documentos ou dados pessoais."
          />
        </Form>
      </details>
    </div>
  );
}
