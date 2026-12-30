import { useHydrated } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { buttonStyles } from "~/components/ui/buttonStyles";
import { Feedback } from "~/components/ui/Feedback";
import { useAction } from "~/lib/useAction";
import { signOut } from "~/server/auth.functions";
import { exportData } from "~/server/export.functions";

function download(json: string) {
  const url = URL.createObjectURL(new Blob([json], { type: "application/json" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = "nexoll-meus-dados.json";
  link.click();
  URL.revokeObjectURL(url);
}

export function AccountActions() {
  const hydrated = useHydrated();
  const action = useAction();
  const exportAll = useServerFn(exportData);
  const leave = useServerFn(signOut);
  const style = `${buttonStyles.outline} disabled:opacity-60`;
  const disabled = !hydrated || action.pending;

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-3">
        <button
          type="button"
          disabled={disabled}
          className={style}
          onClick={() =>
            void action.run(
              () => exportAll(),
              (data) => download(data.json),
            )
          }
        >
          Baixar meus dados
        </button>
        <button
          type="button"
          disabled={disabled}
          className={style}
          onClick={() =>
            void action.run(
              () => leave(),
              () => window.location.assign("/"),
            )
          }
        >
          Sair
        </button>
      </div>
      <Feedback error={action.error} />
    </div>
  );
}
