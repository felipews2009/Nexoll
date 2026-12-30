import { useHydrated } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { buttonStyles } from "~/components/ui/buttonStyles";
import { Feedback } from "~/components/ui/Feedback";
import { useAction } from "~/lib/useAction";
import { startGoogle } from "~/server/auth.functions";

export function GoogleButton({ next }: { next: string }) {
  const hydrated = useHydrated();
  const action = useAction();
  const start = useServerFn(startGoogle);
  return (
    <div className="space-y-2">
      <button
        type="button"
        disabled={!hydrated || action.pending}
        className={`${buttonStyles.outline} w-full disabled:opacity-60`}
        onClick={() =>
          void action.run(
            () => start({ data: next }),
            ({ url }) => window.location.assign(url),
          )
        }
      >
        Continuar com Google
      </button>
      <Feedback error={action.error} />
    </div>
  );
}
