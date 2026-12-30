import { Link } from "@tanstack/react-router";
import { buttonStyles } from "~/components/ui/buttonStyles";

export function NotFoundState() {
  return (
    <section className="mx-auto max-w-md py-16 text-center">
      <h1 className="text-2xl font-bold">Página não encontrada</h1>
      <p className="mt-2 text-text-muted">O endereço não existe ou mudou de lugar.</p>
      <Link to="/" className={`${buttonStyles.primary} mt-6`}>
        Voltar ao início
      </Link>
    </section>
  );
}
