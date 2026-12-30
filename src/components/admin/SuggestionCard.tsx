import { useRouter } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { buttonStyles } from "~/components/ui/buttonStyles";
import { useAction } from "~/lib/useAction";
import { reviewSuggestion, type Suggestion } from "~/server/admin.functions";

export function SuggestionCard({ item }: { item: Suggestion }) {
  const router = useRouter();
  const action = useAction();
  const review = useServerFn(reviewSuggestion);
  const decide = (approve: boolean) =>
    void action.run(
      () => review({ data: { id: item.id, approve } }),
      () => router.invalidate(),
    );

  return (
    <li className="space-y-2 rounded-2xl border border-border bg-surface p-4">
      <h3 className="font-bold break-words">{item.title}</h3>
      <p className="text-sm">{item.category}</p>
      <p className="break-words whitespace-pre-line">{item.description}</p>
      <a
        href={item.url}
        target="_blank"
        rel="noopener noreferrer nofollow ugc"
        className="inline-flex min-h-11 items-center break-all underline"
      >
        {item.url}
      </a>
      <div className="flex flex-wrap gap-3">
        <button
          type="button"
          disabled={action.pending}
          className={buttonStyles.primary}
          onClick={() => decide(true)}
        >
          Criar rascunho
        </button>
        <button
          type="button"
          disabled={action.pending}
          className={buttonStyles.outline}
          onClick={() => decide(false)}
        >
          Rejeitar
        </button>
      </div>
      {action.error && <p role="alert">{action.error}</p>}
    </li>
  );
}
