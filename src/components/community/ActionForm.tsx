import { useRouter } from "@tanstack/react-router";
import { useState, type ReactNode } from "react";
import { Form } from "~/components/ui/Form";
import { useAction } from "~/lib/useAction";
import type { Result } from "~/server/session";

type Props<T> = {
  submitLabel: string;
  successMessage: string | ((data: NoInfer<T>) => string);
  action: (data: Record<string, FormDataEntryValue>, form: FormData) => Promise<Result<T>>;
  children: ReactNode;
};

/** Formulário que envia, recarrega os dados, limpa os campos e confirma. */
export function ActionForm<T = undefined>({
  submitLabel,
  successMessage,
  action,
  children,
}: Props<T>) {
  const router = useRouter();
  const state = useAction();
  const [sent, setSent] = useState(0);
  return (
    <Form
      submitLabel={submitLabel}
      {...state}
      onSubmit={(form) =>
        void state.run(
          () => action(Object.fromEntries(form), form),
          async (data) => {
            await router.invalidate();
            setSent((value) => value + 1);
            return typeof successMessage === "function" ? successMessage(data) : successMessage;
          },
        )
      }
    >
      <div key={sent} className="space-y-3">
        {children}
      </div>
    </Form>
  );
}
