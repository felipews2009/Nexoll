import { useRouter } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { BellRing } from "lucide-react";
import { useState } from "react";
import { buttonStyles } from "~/components/ui/buttonStyles";
import { formatDate } from "~/domain/catalog/labels";
import { reminders, type ReminderSettings, type Tracked } from "~/domain/shelf/tracking";
import { useAction } from "~/lib/useAction";
import { dismissReminder, saveReminderSettings, type Tracking } from "~/server/tracking.functions";
import { OpportunityLink } from "./OpportunityLink";

const options = [
  { key: "seven", label: "7 dias antes" },
  { key: "three", label: "3 dias antes" },
  { key: "one", label: "1 dia antes" },
] as const;

function when(daysLeft: number) {
  if (daysLeft === 0) return "encerram hoje";
  return daysLeft === 1 ? "encerram amanhã" : `encerram em ${daysLeft} dias`;
}

export function Reminders({ items, tracking }: { items: Tracked[]; tracking: Tracking }) {
  const router = useRouter();
  const action = useAction();
  const save = useServerFn(saveReminderSettings);
  const dismiss = useServerFn(dismissReminder);
  // A caixa muda na hora; se o servidor recusar, volta ao que está gravado.
  const [chosen, setChosen] = useState<ReminderSettings | null>(null);
  const settings = action.pending && chosen ? chosen : tracking.settings;
  const list = reminders(items, tracking.settings, tracking.reads);

  function change(next: ReminderSettings) {
    setChosen(next);
    void action.run(
      () => save({ data: next }),
      () => router.invalidate(),
    );
  }

  const checkbox = (key: keyof ReminderSettings, label: string, disabled = false) => (
    <label key={key} className="flex min-h-11 items-center gap-2">
      <input
        type="checkbox"
        className="size-5 shrink-0 accent-primary"
        checked={settings[key]}
        disabled={disabled || action.pending}
        onChange={(event) => change({ ...settings, [key]: event.target.checked })}
      />
      {label}
    </label>
  );

  return (
    <section aria-labelledby="lembretes" className="rounded-2xl border border-border p-4">
      <h2 id="lembretes" className="flex items-center gap-2 text-lg font-bold">
        <BellRing aria-hidden="true" className="size-5" />
        Lembretes
      </h2>
      {list.length === 0 ? (
        <p className="mt-1 text-sm text-text-muted">
          {tracking.settings.enabled ? "Nenhum lembrete agora." : "Os lembretes estão desativados."}
        </p>
      ) : (
        <ul className="mt-2 space-y-2">
          {list.map(({ item, deadline, days }) => (
            <li
              key={item.opportunityId}
              className="rounded-xl border-l-4 border-accent bg-surface-muted p-3"
            >
              <OpportunityLink slug={item.slug} title={item.title} />
              <p>{`As inscrições ${when(item.daysLeft ?? days)}, em ${formatDate(deadline)}.`}</p>
              <button
                type="button"
                disabled={action.pending}
                className={`${buttonStyles.outline} mt-2`}
                onClick={() =>
                  void action.run(
                    () =>
                      dismiss({
                        data: { opportunityId: item.opportunityId, deadline, days },
                      }),
                    () => router.invalidate(),
                  )
                }
              >
                Já vi
              </button>
            </li>
          ))}
        </ul>
      )}
      <details className="mt-2">
        <summary className="flex min-h-11 cursor-pointer items-center font-semibold">
          Configurar lembretes
        </summary>
        <fieldset>
          <legend className="sr-only">Lembretes de prazo</legend>
          {checkbox("enabled", "Receber lembretes")}
          <div className="pl-7">
            {options.map(({ key, label }) => checkbox(key, label, !settings.enabled))}
          </div>
        </fieldset>
        <p className="text-sm text-text-muted">
          Os lembretes aparecem aqui na estante quando você abre o Nexoll. Ainda não enviamos e-mail
          nem notificação no celular.
        </p>
      </details>
      {action.error && <p role="alert">{action.error}</p>}
    </section>
  );
}
