import { useRouter } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useState } from "react";
import { useAction } from "~/lib/useAction";
import { setMembership } from "~/server/collection.functions";
import type { Collection, ShelfEntry } from "~/server/shelf.functions";

type Props = { entry: ShelfEntry; collections: Collection[] };

export function EntryCollections({ entry, collections }: Props) {
  const router = useRouter();
  const action = useAction();
  const set = useServerFn(setMembership);
  // A caixa muda na hora; se o servidor recusar, volta ao que está gravado.
  const [choice, setChoice] = useState<{ id: string; on: boolean } | null>(null);
  const mine = collections.filter((item) => entry.collectionIds.includes(item.id));

  return (
    <details>
      <summary className="flex min-h-11 cursor-pointer items-center font-semibold break-words">
        Coleções
        {mine.length > 0 && <span className="ml-1 text-accent-text">({mine.length})</span>}
      </summary>
      {collections.length === 0 ? (
        <p className="text-sm">Crie uma coleção em “Minhas coleções”, no alto da estante.</p>
      ) : (
        <fieldset disabled={action.pending}>
          <legend className="sr-only">Coleções de {entry.title}</legend>
          {collections.map((collection) => (
            <label key={collection.id} className="flex min-h-11 items-center gap-2 break-all">
              <input
                type="checkbox"
                className="size-5 shrink-0 accent-primary"
                checked={
                  action.pending && choice?.id === collection.id
                    ? choice.on
                    : entry.collectionIds.includes(collection.id)
                }
                onChange={(event) => {
                  const on = event.target.checked;
                  setChoice({ id: collection.id, on });
                  void action.run(
                    () => set({ data: { collectionId: collection.id, entryId: entry.id, on } }),
                    () => router.invalidate(),
                  );
                }}
              />
              {collection.name}
            </label>
          ))}
        </fieldset>
      )}
      {action.error && <p role="alert">{action.error}</p>}
    </details>
  );
}
