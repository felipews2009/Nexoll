import { Link } from "@tanstack/react-router";
import { ArrowRight, Library } from "lucide-react";
import { Bookshelf } from "~/components/illustrations/Bookshelf";
import { buttonStyles } from "~/components/ui/buttonStyles";

export function Hero({ signedIn }: { signedIn: boolean }) {
  return (
    <section className="grid items-center gap-10 py-2 md:grid-cols-[1.15fr_1fr] md:py-8">
      <div>
        <h1 className="text-4xl leading-tight font-extrabold tracking-tight text-balance lg:text-5xl">
          Oportunidades para ir mais longe.{" "}
          <span className="mt-2 block text-2xl leading-snug font-bold text-accent-text lg:text-3xl">
            Um lugar para organizar seu caminho.
          </span>
        </h1>
        <p className="mt-5 max-w-prose text-lg leading-relaxed text-text-muted">
          Descubra olimpíadas, bolsas, vestibulares e programas acadêmicos. Salve o que interessa,
          acompanhe prazos e construa sua própria trajetória.
        </p>
        <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
          <Link to="/explorar" className={`${buttonStyles.accent} min-h-12`}>
            Encontrar oportunidades
            <ArrowRight aria-hidden="true" className="size-5" />
          </Link>
          <Link
            to={signedIn ? "/estante" : "/estante/demonstracao"}
            className={`${buttonStyles.outline} min-h-12`}
          >
            <Library aria-hidden="true" className="size-5" />
            Organizar minha trajetória
          </Link>
        </div>
      </div>
      <Bookshelf className="mx-auto w-full max-w-md md:max-w-none" />
    </section>
  );
}
