import { useRouter } from "@tanstack/react-router";
import { buttonStyles } from "~/components/ui/buttonStyles";
import { Feedback } from "~/components/ui/Feedback";
import { useAction } from "~/lib/useAction";
import type { Result } from "~/server/session";

type Props = {
  pressed: boolean;
  label: string;
  pressedLabel: string;
  action: (on: boolean) => Promise<Result>;
};

export function ToggleButton({ pressed, label, pressedLabel, action }: Props) {
  const router = useRouter();
  const state = useAction();
  return (
    <div>
      <button
        type="button"
        disabled={state.pending}
        className={`${pressed ? buttonStyles.primary : buttonStyles.outline} disabled:opacity-60`}
        onClick={() =>
          void state.run(
            () => action(!pressed),
            () => router.invalidate(),
          )
        }
      >
        {pressed ? pressedLabel : label}
      </button>
      <Feedback error={state.error} />
    </div>
  );
}
