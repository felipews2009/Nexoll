import { useRouter } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useAction } from "~/lib/useAction";
import { deleteContent } from "~/server/community.functions";

export function DeleteButton({ kind, id }: { kind: "post" | "comment"; id: string }) {
  const router = useRouter();
  const action = useAction();
  const remove = useServerFn(deleteContent);
  return (
    <>
      <button
        type="button"
        disabled={action.pending}
        className="min-h-11 text-sm underline"
        onClick={() => {
          if (!window.confirm("Apagar de vez?")) return;
          void action.run(
            () => remove({ data: { kind, id } }),
            () => router.invalidate(),
          );
        }}
      >
        Apagar
      </button>
      {action.error && <p role="alert">{action.error}</p>}
    </>
  );
}
