import { Link } from "@tanstack/react-router";

export function OpportunityLink({ slug, title }: { slug: string | null; title: string }) {
  if (!slug) return <span className="font-semibold break-words">{title}</span>;
  return (
    <Link
      to="/oportunidades/$slug"
      params={{ slug }}
      className="inline-flex min-h-11 items-center font-semibold break-words underline"
    >
      {title}
    </Link>
  );
}
