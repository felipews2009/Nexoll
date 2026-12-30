import { useRouter } from "@tanstack/react-router";
import { buttonStyles } from "~/components/ui/buttonStyles";

/** Nunca exibe a mensagem interna do erro. */
export function ErrorState() {
  const router = useRouter();
  return (
    <section role="alert" className="mx-auto max-w-md py-16 text-center">
      <h1 className="text-2xl font-bold">Esta página não carregou</h1>
      <p className="mt-2 text-text-muted">Algo deu errado do nosso lado. Tente de novo.</p>
      <button
        type="button"
        className={`${buttonStyles.primary} mt-6 cursor-pointer`}
        onClick={() => void router.invalidate()}
      >
        Tentar novamente
      </button>
    </section>
  );
}
