import { Link } from "@tanstack/react-router";
import { buttonStyles } from "./buttonStyles";

export function ComingSoon({ title, description }: { title: string; description: string }) {
  return (
    <section className="mx-auto max-w-xl py-10 text-center">
      <p className="text-sm font-semibold text-accent-text">Em construção</p>
      <h1 className="mt-2 text-3xl font-bold tracking-tight">{title}</h1>
      <p className="mt-3 text-text-muted">{description}</p>
      <Link to="/" className={`${buttonStyles.outline} mt-6`}>
        Voltar ao início
      </Link>
    </section>
  );
}
