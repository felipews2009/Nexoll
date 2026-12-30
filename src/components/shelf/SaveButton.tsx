import { Link, useRouter } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { buttonStyles } from "~/components/ui/buttonStyles";
import { useAction } from "~/lib/useAction";
import { saveToShelf } from "~/server/shelf.functions";

type Props = {
  opportunityId: string;
  editionId: string | null;
  slug: string;
  signedIn: boolean;
  saved: boolean;
};

export function SaveButton({ opportunityId, editionId, slug, signedIn, saved }: Props) {
  const router = useRouter();
  const action = useAction();
  const save = useServerFn(saveToShelf);

  if (!signedIn) {
    return (
      <Link to="/auth" search={{ next: `/oportunidades/${slug}` }} className={buttonStyles.outline}>
        Entrar para salvar
      </Link>
    );
  }
  if (saved) {
    return (
      <Link to="/estante" className={buttonStyles.outline}>
        Na sua estante
      </Link>
    );
  }
  return (
    <>
      <button
        type="button"
        disabled={action.pending}
        className={`${buttonStyles.primary} disabled:opacity-60`}
        onClick={() =>
          void action.run(
            () => save({ data: { opportunityId, editionId } }),
            () => router.invalidate(),
          )
        }
      >
        Salvar na estante
      </button>
      {action.error && <p role="alert">{action.error}</p>}
    </>
  );
}
