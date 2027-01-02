import { createFileRoute, Link } from "@tanstack/react-router";
import { AccountActions } from "~/components/account/AccountActions";
import { AgeForm } from "~/components/account/AgeForm";
import { DeleteAccount } from "~/components/account/DeleteAccount";
import { ProfileForm } from "~/components/account/ProfileForm";
import { safeNext } from "~/domain/auth/redirect";
import { requireViewer } from "~/lib/requireViewer";
import { pageHead } from "~/lib/seo";

export const Route = createFileRoute("/conta")({
  // "next" existe quando falta a idade para voltar ao que a pessoa estava fazendo.
  validateSearch: (search: Record<string, unknown>): { next?: string } =>
    typeof search["next"] === "string" ? { next: safeNext(search["next"]) } : {},
  loader: () => requireViewer("/conta"),
  head: () => pageHead("Minha conta", "Seu perfil e seus dados no Nexoll."),
  component: Conta,
});

const link = "inline-flex min-h-11 items-center font-semibold text-accent-text underline";

function Conta() {
  const { email, profile } = Route.useLoaderData();
  const { next } = Route.useSearch();
  return (
    <section className="mx-auto max-w-xl space-y-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Minha conta</h1>
        <p className="mt-1 break-all text-text-muted">{email}</p>
        <div className="flex flex-wrap gap-x-4">
          {profile.isPublic && (
            <Link to="/u/$username" params={{ username: profile.username }} className={link}>
              Ver meu perfil público
            </Link>
          )}
          <Link to="/reset-password" className={link}>
            Trocar senha
          </Link>
        </div>
      </div>
      {profile.ageRange === null && (
        <>
          {next && (
            <p className="rounded-2xl bg-surface-muted p-4">
              Falta só informar a sua idade. Depois você volta para onde estava.
            </p>
          )}
          <AgeForm next={next} />
        </>
      )}
      <ProfileForm profile={profile} />
      <div className="space-y-3">
        <h2 className="text-xl font-bold">Seus dados</h2>
        <AccountActions />
      </div>
      <details className="rounded-2xl border border-border p-4">
        <summary className="min-h-11 cursor-pointer py-2 font-semibold">Excluir conta</summary>
        <DeleteAccount />
      </details>
    </section>
  );
}
