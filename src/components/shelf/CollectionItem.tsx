import { useRouter } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useState } from "react";
import { buttonStyles } from "~/components/ui/buttonStyles";
import { Form } from "~/components/ui/Form";
import { TextField } from "~/components/ui/TextField";
import { useAction } from "~/lib/useAction";
import { deleteCollection, renameCollection } from "~/server/collection.functions";
import type { Collection } from "~/server/shelf.functions";

export function CollectionItem({ collection, total }: { collection: Collection; total: number }) {
  const router = useRouter();
  const renaming = useAction();
  const removing = useAction();
  const rename = useServerFn(renameCollection);
  const remove = useServerFn(deleteCollection);
  const [confirming, setConfirming] = useState(false);

  return (
    <li className="py-2">
      <details>
        <summary className="flex min-h-11 cursor-pointer items-center justify-between gap-3">
          <span className="font-semibold break-all">{collection.name}</span>
          <span className="shrink-0 text-sm text-text-muted">
            {total === 1 ? "1 item" : `${total} itens`}
          </span>
        </summary>
        <Form
          submitLabel="Salvar nome"
          {...renaming}
          onSubmit={(form) =>
            void renaming.run(
              () => rename({ data: { id: collection.id, ...Object.fromEntries(form) } }),
              async () => {
                await router.invalidate();
                return "Nome salvo.";
              },
            )
          }
        >
          <TextField
            label="Nome da coleção"
            name="name"
            maxLength={60}
            defaultValue={collection.name}
            required
          />
        </Form>
        <button
          type="button"
          disabled={removing.pending}
          className={`${buttonStyles.outline} mt-3 w-full`}
          onClick={() => {
            if (!confirming) return setConfirming(true);
            void removing.run(
              () => remove({ data: { id: collection.id } }),
              () => router.invalidate(),
            );
          }}
        >
          {confirming ? "Confirmar exclusão" : "Excluir coleção"}
        </button>
        {confirming && (
          <p role="status" className="mt-1 text-sm">
            As oportunidades continuam na sua estante.
          </p>
        )}
        {removing.error && <p role="alert">{removing.error}</p>}
      </details>
    </li>
  );
}
