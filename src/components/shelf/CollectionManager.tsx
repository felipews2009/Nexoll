import { useRouter } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useState } from "react";
import { buttonStyles } from "~/components/ui/buttonStyles";
import { Form } from "~/components/ui/Form";
import { TextField } from "~/components/ui/TextField";
import { useAction } from "~/lib/useAction";
import { createCollection } from "~/server/collection.functions";
import type { Collection, ShelfEntry } from "~/server/shelf.functions";
import { CollectionItem } from "./CollectionItem";

type Props = { collections: Collection[]; entries: ShelfEntry[] };

export function CollectionManager({ collections, entries }: Props) {
  const router = useRouter();
  const adding = useAction();
  const create = useServerFn(createCollection);
  // Trocar a chave limpa o campo só depois que a coleção foi criada.
  const [created, setCreated] = useState(0);
  const count = (id: string) => entries.filter((e) => e.collectionIds.includes(id)).length;

  return (
    <details className="rounded-2xl border border-border p-4">
      <summary className={`${buttonStyles.outline} w-full cursor-pointer`}>
        Minhas coleções ({collections.length})
      </summary>
      <p className="mt-3 text-sm text-text-muted">Só você vê as suas coleções.</p>
      <ul className="my-3 divide-y divide-border">
        {collections.map((item) => (
          <CollectionItem key={item.id} collection={item} total={count(item.id)} />
        ))}
      </ul>
      <Form
        submitLabel="Criar coleção"
        {...adding}
        onSubmit={(form) =>
          void adding.run(
            () => create({ data: Object.fromEntries(form) }),
            async () => {
              await router.invalidate();
              setCreated((value) => value + 1);
            },
          )
        }
      >
        <TextField
          key={created}
          label="Nome da nova coleção"
          name="name"
          maxLength={60}
          hint="Ex.: Vestibulares 2027, Intercâmbios, Iniciação científica."
          required
        />
      </Form>
    </details>
  );
}
