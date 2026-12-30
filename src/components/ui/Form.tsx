import { useHydrated } from "@tanstack/react-router";
import type { FormEvent, ReactNode } from "react";
import { buttonStyles } from "./buttonStyles";
import { Feedback } from "./Feedback";

type Props = {
  submitLabel: string;
  pending: boolean;
  error: string;
  success?: string;
  onSubmit: (data: FormData) => void;
  children: ReactNode;
};

export function Form({ submitLabel, pending, error, success, onSubmit, children }: Props) {
  // Antes da hidratação o botão fica desativado: um envio nativo exporia a senha.
  const hydrated = useHydrated();
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    onSubmit(new FormData(event.currentTarget));
  }
  return (
    <form method="post" onSubmit={submit} className="space-y-4">
      {children}
      <Feedback error={error} {...(success === undefined ? {} : { success })} />
      <button
        type="submit"
        disabled={!hydrated || pending}
        className={`${buttonStyles.accent} w-full disabled:opacity-60`}
      >
        {pending ? "Aguarde..." : submitLabel}
      </button>
    </form>
  );
}
