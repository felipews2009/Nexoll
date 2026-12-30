import { useRouter } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useState } from "react";
import { buttonStyles } from "~/components/ui/buttonStyles";
import { useAction } from "~/lib/useAction";
import { removeGoal, toggleGoal, type Goal } from "~/server/shelf.functions";

export function GoalItem({ goal }: { goal: Goal }) {
  const router = useRouter();
  const action = useAction();
  const toggle = useServerFn(toggleGoal);
  const remove = useServerFn(removeGoal);
  // Marca na hora e desfaz se o servidor recusar.
  const [completed, setCompleted] = useState(goal.completed);
  const refresh = () => router.invalidate();

  async function change(next: boolean) {
    setCompleted(next);
    await action.run(async () => {
      try {
        const result = await toggle({ data: { id: goal.id, completed: next } });
        if (!result.ok) setCompleted(!next);
        return result;
      } catch (error) {
        setCompleted(!next);
        throw error;
      }
    }, refresh);
  }

  return (
    <li>
      <div className="flex items-center gap-3">
        <label className="flex min-h-11 min-w-0 flex-1 items-center gap-3">
          <input
            type="checkbox"
            checked={completed}
            disabled={action.pending}
            className="size-5 shrink-0 accent-primary"
            onChange={(event) => void change(event.target.checked)}
          />
          <span className={`break-words ${completed ? "line-through" : ""}`}>{goal.title}</span>
        </label>
        <button
          type="button"
          aria-label={`Apagar a meta: ${goal.title}`}
          disabled={action.pending}
          className={buttonStyles.outline}
          onClick={() => void action.run(() => remove({ data: { id: goal.id } }), refresh)}
        >
          Apagar
        </button>
      </div>
      {action.error && <p role="alert">{action.error}</p>}
    </li>
  );
}
