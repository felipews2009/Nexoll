import { createFileRoute, Link, redirect } from "@tanstack/react-router";
import { GoogleButton } from "~/components/auth/GoogleButton";
import { RecoverForm } from "~/components/auth/RecoverForm";
import { SignInForm } from "~/components/auth/SignInForm";
import { SignUpForm } from "~/components/auth/SignUpForm";
import { accountsUnavailable } from "~/domain/auth/messages";
import { accountReason } from "~/domain/auth/reason";
import { safeNext } from "~/domain/auth/redirect";
import { pageHead } from "~/lib/seo";
import { getViewer } from "~/server/viewer.functions";

const titles = { entrar: "Entrar", criar: "Criar conta", recuperar: "Recuperar senha" } as const;
type Mode = keyof typeof titles;
type Search = { modo?: Mode; next?: string; erro?: "link" };

export const Route = createFileRoute("/auth/")({
  validateSearch: (search: Record<string, unknown>): Search => ({
    ...(search["modo"] === "criar" || search["modo"] === "recuperar"
      ? { modo: search["modo"] }
      : {}),
    ...(typeof search["next"] === "string" ? { next: safeNext(search["next"]) } : {}),
    ...(search["erro"] === "link" ? { erro: "link" as const } : {}),
  }),
  loaderDeps: ({ search }) => ({ next: search.next }),
  loader: async ({ deps }) => {
    const viewer = await getViewer().catch(() => ({ status: "indisponivel" as const }));
    if (viewer.status === "logado") throw redirect({ href: deps.next ?? "/conta" });
    return { available: viewer.status !== "indisponivel" };
  },
  head: () => pageHead("Entrar", "Entre no Nexoll para organizar as suas oportunidades."),
  component: Auth,
});

const link = "inline-flex min-h-11 items-center px-2 font-semibold text-accent-text underline";

function Auth() {
  const { available } = Route.useLoaderData();
  const { modo = "entrar", next = "/conta", erro } = Route.useSearch();
  const reason = modo === "recuperar" ? null : accountReason(next);
  return (
    <section className="mx-auto max-w-md space-y-6">
      <h1 className="text-3xl font-bold tracking-tight">{titles[modo]}</h1>
      {!available && <p>{accountsUnavailable}</p>}
      {reason && (
        <div className="rounded-2xl bg-surface-muted p-4">
          <p>{reason}</p>
          {next === "/estante" && (
            <Link to="/estante/demonstracao" className={link}>
              Ver uma demonstração antes
            </Link>
          )}
        </div>
      )}
      {available && (
        <>
          {erro && (
            <p role="alert" className="font-medium text-accent-text">
              O link não funcionou. Ele pode ter expirado ou ter sido aberto em outro aparelho. Se
              você acabou de confirmar o e-mail, entre com a sua senha; para trocar a senha, peça um
              novo link.
            </p>
          )}
          {modo === "entrar" && <SignInForm next={next} />}
          {modo === "criar" && <SignUpForm next={next} />}
          {modo === "recuperar" && <RecoverForm />}
          {modo !== "recuperar" && (
            <>
              <GoogleButton next={next} />
              <p className="text-sm text-text-muted">
                Contas criadas com Google informam a faixa de idade no primeiro acesso.
              </p>
            </>
          )}
          <nav aria-label="Opções de acesso" className="flex flex-wrap justify-center gap-2">
            {modo !== "entrar" && (
              <Link to="/auth" search={{ next }} className={link}>
                Já tenho conta
              </Link>
            )}
            {modo !== "criar" && (
              <Link to="/auth" search={{ modo: "criar", next }} className={link}>
                Criar conta
              </Link>
            )}
            {modo === "entrar" && (
              <Link to="/auth" search={{ modo: "recuperar" }} className={link}>
                Esqueci a senha
              </Link>
            )}
          </nav>
        </>
      )}
    </section>
  );
}
