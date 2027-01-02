import { Link, useRouter } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { ItemStatus } from "~/components/shelf/ShelfOverview";
import { buttonStyles } from "~/components/ui/buttonStyles";
import { Form } from "~/components/ui/Form";
import { SelectField } from "~/components/ui/SelectField";
import { TextField } from "~/components/ui/TextField";
import { shelfStages, stageLabels } from "~/domain/shelf/shelf";
import { useAction } from "~/lib/useAction";
import { removeEntry, updateEntry, type ShelfEntry } from "~/server/shelf.functions";

const stageOptions = shelfStages.map((value) => ({ value, label: stageLabels[value] }));

export function EntryCard({ entry }: { entry: ShelfEntry }) {
  const router = useRouter();
  const saving = useAction();
  const removing = useAction();
  const update = useServerFn(updateEntry);
  const remove = useServerFn(removeEntry);

  return (
    <li className="space-y-2 rounded-2xl border border-border bg-surface p-4">
      <h3 className="font-bold break-words">
        {entry.slug ? (
          <Link
            to="/oportunidades/$slug"
            params={{ slug: entry.slug }}
            className="inline-flex min-h-11 items-center underline"
          >
            {entry.title}
          </Link>
        ) : (
          entry.title
        )}
      </h3>
      {entry.stage !== "conquistas" && <ItemStatus item={entry} />}
      {entry.stage === "conquistas" && (
        <p>
          {entry.result} ({entry.year})
        </p>
      )}
      <details>
        <summary className="flex min-h-11 cursor-pointer items-center font-semibold">
          Editar
        </summary>
        <Form
          submitLabel="Salvar alterações"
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
          <SelectField
            label="Onde fica"
            name="stage"
            placeholder="Escolha"
            options={stageOptions}
            defaultValue={entry.stage}
            required
          />
          <TextField
            label="Resultado"
            name="result"
            maxLength={60}
            defaultValue={entry.result}
            hint="Obrigatório na sala de troféus. Ex.: medalha de bronze."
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
        <button
          type="button"
          disabled={removing.pending}
          className={`${buttonStyles.outline} mt-3 w-full`}
          onClick={() =>
            void removing.run(
              () => remove({ data: { id: entry.id } }),
              () => router.invalidate(),
            )
          }
        >
          Tirar da estante
        </button>
        {removing.error && <p role="alert">{removing.error}</p>}
      </details>
    </li>
  );
}
