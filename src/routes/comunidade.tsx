import { createFileRoute, Link } from "@tanstack/react-router";
import { NewPost } from "~/components/community/NewPost";
import { PostCard } from "~/components/community/PostCard";
import { buttonStyles } from "~/components/ui/buttonStyles";
import {
  parseFeedSearch,
  postTypeLabels,
  postTypeValues,
  type FeedSearch,
} from "~/domain/community/community";
import { pageHead } from "~/lib/seo";
import { getFeed } from "~/server/community.functions";

export const Route = createFileRoute("/comunidade")({
  validateSearch: parseFeedSearch,
  loaderDeps: ({ search }) => search,
  loader: ({ deps }) => getFeed({ data: deps }),
  head: () =>
    pageHead("Comunidade", "Dicas, perguntas e conquistas entre estudantes, com moderação."),
  component: Comunidade,
});

const link = "inline-flex min-h-11 items-center underline";

function Comunidade() {
  const feed = Route.useLoaderData();
  const search = Route.useSearch();
  const page = search.pagina ?? 1;
  const toPage = (target: number): FeedSearch => {
    const next: FeedSearch = { ...search, pagina: target };
    if (target === 1) delete next.pagina;
    return next;
  };

  return (
    <div className="mx-auto max-w-2xl space-y-5">
      <h1 className="text-3xl font-bold tracking-tight">Comunidade</h1>
      <p>
        Um filtro automático segura para análise o que parece fora das regras. Leia as{" "}
        <Link to="/regras" className="underline">
          regras da comunidade
        </Link>
        .
      </p>
      {!feed.available && <p>A comunidade ainda não está disponível neste site.</p>}
      <div className="flex flex-wrap gap-x-4">
        {feed.signedIn && (
          <Link to="/minhas-publicacoes" className={link}>
            Minhas publicações
          </Link>
        )}
        {feed.staff && (
          <Link to="/admin/moderacao" className={link}>
            Moderação
          </Link>
        )}
      </div>
      {feed.canPost && <NewPost />}
      {feed.available && !feed.signedIn && (
        <p>
          <Link to="/auth" search={{ next: "/comunidade" }} className="underline">
            Entre
          </Link>{" "}
          para participar.
        </p>
      )}
      {feed.signedIn && !feed.canPost && (
        <p>
          {feed.suspended
            ? "Sua conta está suspensa: você pode ler, mas não publicar nem comentar."
            : "Na sua faixa etária, você pode ler e denunciar, mas ainda não publicar nem comentar."}
        </p>
      )}
      <nav aria-label="Tipo de publicação" className="flex flex-wrap gap-2">
        {[undefined, ...postTypeValues].map((type) => (
          <Link
            key={type ?? "tudo"}
            to="/comunidade"
            search={type ? { tipo: type } : {}}
            aria-current={search.tipo === type ? "true" : undefined}
            className={search.tipo === type ? buttonStyles.primary : buttonStyles.outline}
          >
            {type ? postTypeLabels[type] : "Tudo"}
          </Link>
        ))}
      </nav>
      {feed.available && feed.posts.length === 0 && <p>Nenhuma publicação por aqui ainda.</p>}
      {feed.posts.map((post) => (
        <PostCard key={post.id} post={post} signedIn={feed.signedIn} canPost={feed.canPost} />
      ))}
      {(page > 1 || feed.hasNext) && (
        <nav aria-label="Páginas" className="flex justify-between gap-3">
          {page > 1 ? (
            <Link to="/comunidade" search={toPage(page - 1)} className={buttonStyles.outline}>
              Anterior
            </Link>
          ) : (
            <span />
          )}
          {feed.hasNext && (
            <Link to="/comunidade" search={toPage(page + 1)} className={buttonStyles.outline}>
              Próxima
            </Link>
          )}
        </nav>
      )}
    </div>
  );
}
