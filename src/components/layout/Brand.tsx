import { Link } from "@tanstack/react-router";
import { Wordmark } from "./Wordmark";

export function Brand() {
  return (
    <Link to="/" className="inline-flex min-h-11 items-center" aria-label="Nexoll, página inicial">
      <Wordmark className="h-12 w-auto" />
    </Link>
  );
}
