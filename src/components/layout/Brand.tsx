import { Link } from "@tanstack/react-router";

export function Brand() {
  return (
    <Link
      to="/"
      className="inline-flex min-h-11 items-center text-2xl font-extrabold tracking-tight text-text"
      aria-label="Nexoll, página inicial"
    >
      nexoll<span className="text-accent-text">.</span>
    </Link>
  );
}
