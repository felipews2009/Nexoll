import { Compass, Library, MessagesSquare } from "lucide-react";

const steps = [
  {
    icon: Compass,
    title: "Descubra",
    text: "Explore olimpíadas, bolsas, programas e outras oportunidades acadêmicas, com informações organizadas e acesso às fontes oficiais.",
  },
  {
    icon: Library,
    title: "Organize",
    text: "Monte sua estante, acompanhe prazos e organize suas metas para não perder nenhuma oportunidade.",
  },
  {
    icon: MessagesSquare,
    title: "Compartilhe",
    text: "Registre suas conquistas, compartilhe experiências e troque dicas com outros estudantes.",
  },
];

export function HowItWorks() {
  return (
    <section aria-labelledby="como-funciona" className="mt-16 md:mt-20">
      <h2
        id="como-funciona"
        className="text-2xl font-bold tracking-tight md:text-center md:text-3xl"
      >
        Como funciona
      </h2>
      <ol className="mt-6 grid gap-4 md:mt-8 md:grid-cols-3 md:gap-6">
        {steps.map(({ icon: Icon, title, text }, index) => (
          <li
            key={title}
            className="rounded-2xl border border-border bg-surface p-6 border-t-4 border-t-accent"
          >
            <div className="flex items-center justify-between">
              <span className="flex size-12 items-center justify-center rounded-xl bg-surface-muted text-primary">
                <Icon aria-hidden="true" className="size-6" />
              </span>
              {/* A ordem já é anunciada pela lista numerada. */}
              <span aria-hidden="true" className="text-3xl font-extrabold text-accent-text">
                {String(index + 1).padStart(2, "0")}
              </span>
            </div>
            <h3 className="mt-5 text-xl font-bold">{title}</h3>
            <p className="mt-2 leading-relaxed text-text-muted">{text}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}
