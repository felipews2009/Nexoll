import { Link } from "@tanstack/react-router";
import type { Author } from "~/server/community.functions";

export function AuthorName({ author }: { author: Author }) {
  if (!author) return <span>Estudante (perfil privado)</span>;
  return (
    <Link
      to="/u/$username"
      params={{ username: author.username }}
      className="inline-flex min-h-11 items-center underline"
    >
      {author.displayName}
    </Link>
  );
}
