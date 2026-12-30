import { createFileRoute, Link } from "@tanstack/react-router";
import { NewPasswordForm } from "~/components/auth/NewPasswordForm";
import { buttonStyles } from "~/components/ui/buttonStyles";
import { pageHead } from "~/lib/seo";
import { getViewer } from "~/server/viewer.functions";

export const Route = createFileRoute("/reset-password")({
  loader: async () => {
    const viewer = await getViewer().catch(() => ({ status: "indisponivel" as const }));
    return { signedIn: viewer.status === "logado" };
  },
  head: () => pageHead("Nova senha", "Crie uma nova senha para a sua conta Nexoll."),
  component: ResetPassword,
});

function ResetPassword() {
  const { signedIn } = Route.useLoaderData();
  return (
    <section className="mx-auto max-w-md space-y-6">
      <h1 className="text-3xl font-bold tracking-tight">Nova senha</h1>
      {signedIn ? (
        <NewPasswordForm />
      ) : (
        <>
          <p>Para trocar a senha, abra o link que enviamos por e-mail ou peça um novo.</p>
          <Link to="/auth" search={{ modo: "recuperar" }} className={buttonStyles.accent}>
            Pedir novo link
          </Link>
        </>
      )}
    </section>
  );
}
