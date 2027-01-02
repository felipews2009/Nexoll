import { Link, useRouter } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useState } from "react";
import { ItemStatus } from "~/components/shelf/ShelfOverview";
import { buttonStyles } from "~/components/ui/buttonStyles";
import { fieldStyle } from "~/components/ui/fieldStyles";
import { progressLabels, shelfStatuses } from "~/domain/shelf/shelf";
import { useAction } from "~/lib/useAction";
import { removeEntry, setStatus, type Collection, type ShelfEntry } from "~/server/shelf.functions";
import { EntryCollections } from "./EntryCollections";
import { TrophyForm } from "./TrophyForm";

type Props = { entry: ShelfEntry; collections: Collection[] };

export function EntryCard({ entry, collections }: Props) {
  const router = useRouter();
  const changing = useAction();
  const removing = useAction();
  const update = useServerFn(setStatus);
  const remove = useServerFn(removeEntry);
  const [chosen, setChosen] = useState(entry.progress);
  const selectId = `status-${entry.id}`;

  function change(value: string) {
    const status = shelfStatuses.find((item) => item === value);
    if (!status) return;
    setChosen(status);
    void changing.run(
      () => update({ data: { id: entry.id, status } }),
      async () => {
        await router.invalidate();
        // O cartão pode mudar de seção; o foco volta para o mesmo campo.
        requestAnimationFrame(() => document.getElementById(selectId)?.focus());
      },
    );
  }

  return (
    <li className="space-y-3 rounded-2xl border border-border bg-surface p-4">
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
      <ItemStatus item={entry} />
      <div>
        <label htmlFor={selectId} className="mb-1 block text-sm font-semibold">
          Meu status
        </label>
        <select
          id={selectId}
          className={fieldStyle}
          value={changing.pending ? chosen : entry.progress}
          aria-busy={changing.pending}
          onChange={(event) => change(event.target.value)}
        >
          {shelfStatuses.map((status) => (
            <option key={status} value={status}>
              {progressLabels[status]}
            </option>
          ))}
        </select>
        {changing.error && <p role="alert">{changing.error}</p>}
      </div>
      {entry.progress === "concluido" && <TrophyForm entry={entry} />}
      <EntryCollections entry={entry} collections={collections} />
      <button
        type="button"
        disabled={removing.pending}
        className={`${buttonStyles.outline} w-full`}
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
    </li>
  );
}
