import { useRouter } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useState } from "react";
import { Form } from "~/components/ui/Form";
import { TextField } from "~/components/ui/TextField";
import { useAction } from "~/lib/useAction";
import { addGoal, type Goal } from "~/server/shelf.functions";
import { GoalItem } from "./GoalItem";

export function GoalList({ goals }: { goals: Goal[] }) {
  const router = useRouter();
  const adding = useAction();
  const add = useServerFn(addGoal);
  // Trocar a chave limpa o campo só depois que a meta foi salva.
  const [saved, setSaved] = useState(0);
  const refresh = () => router.invalidate();

  return (
    <section aria-labelledby="metas">
      <h2 id="metas" className="text-2xl font-bold">
        Metas
      </h2>
      <ul className="my-3 space-y-2">
        {goals.map((goal) => (
          <GoalItem key={goal.id} goal={goal} />
        ))}
      </ul>
      <Form
        submitLabel="Adicionar meta"
        {...adding}
        onSubmit={(form) =>
          void adding.run(
            () => add({ data: Object.fromEntries(form) }),
            async () => {
              await refresh();
              setSaved((value) => value + 1);
            },
          )
        }
      >
        <TextField key={saved} label="Nova meta" name="title" maxLength={180} required />
      </Form>
    </section>
  );
}
