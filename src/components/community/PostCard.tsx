import { useServerFn } from "@tanstack/react-start";
import { ToggleButton } from "~/components/social/ToggleButton";
import { TextArea } from "~/components/ui/TextArea";
import { postTypeLabels } from "~/domain/community/community";
import { formatDate } from "~/domain/catalog/labels";
import { createComment, setReaction, type FeedPost } from "~/server/community.functions";
import { ActionForm } from "./ActionForm";
import { AuthorName } from "./AuthorName";
import { DeleteButton } from "./DeleteButton";
import { ReportButton } from "./ReportButton";

type Props = { post: FeedPost; signedIn: boolean; canPost: boolean };

export function PostCard({ post, signedIn, canPost }: Props) {
  const comment = useServerFn(createComment);
  const react = useServerFn(setReaction);
  const comments = post.comments.length;

  return (
    <article className="space-y-3 rounded-2xl border border-border bg-surface p-5">
      <p className="text-sm font-semibold text-accent-text">{postTypeLabels[post.type]}</p>
      <h2 className="text-xl font-bold break-words">{post.title}</h2>
      <p className="text-sm text-text-muted">
        <AuthorName author={post.author} /> · {formatDate(post.createdAt)}
      </p>
      <p className="break-words whitespace-pre-line">{post.body}</p>
      <p className="text-sm">{post.reactions === 1 ? "1 apoio" : `${post.reactions} apoios`}</p>
      <div className="flex flex-wrap items-start gap-4">
        {canPost && !post.own && (
          <ToggleButton
            pressed={post.reacted}
            label="Apoiar"
            pressedLabel="Apoiado (desfazer)"
            action={(on) => react({ data: { postId: post.id, on } })}
          />
        )}
        {post.own && <DeleteButton kind="post" id={post.id} />}
        {signedIn && !post.own && (
          <ReportButton kind="post" id={post.id} label="Denunciar publicação" />
        )}
      </div>
      <details>
        <summary className="flex min-h-11 cursor-pointer items-center font-semibold">
          {comments === 1 ? "1 comentário" : `${comments} comentários`}
        </summary>
        <ul className="space-y-3">
          {post.comments.map((item) => (
            <li key={item.id} className="rounded-xl bg-surface-muted p-3">
              <p className="text-sm font-semibold">
                <AuthorName author={item.author} />
              </p>
              <p className="break-words whitespace-pre-line">{item.body}</p>
              {item.own && <DeleteButton kind="comment" id={item.id} />}
              {signedIn && !item.own && (
                <ReportButton kind="comment" id={item.id} label="Denunciar comentário" />
              )}
            </li>
          ))}
        </ul>
        {canPost && (
          <div className="mt-3">
            <ActionForm<{ published: boolean }>
              submitLabel="Comentar"
              successMessage={({ published }) =>
                published ? "Comentário publicado!" : "Comentário enviado para análise."
              }
              action={(data) => comment({ data: { postId: post.id, ...data } })}
            >
              <TextArea label="Seu comentário" name="body" maxLength={1000} required />
            </ActionForm>
          </div>
        )}
      </details>
    </article>
  );
}
