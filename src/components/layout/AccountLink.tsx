import { Link } from "@tanstack/react-router";
import { CircleUserRound } from "lucide-react";

const style =
  "inline-flex min-h-11 min-w-11 items-center justify-center gap-2 rounded-lg px-3 font-semibold hover:bg-surface-muted";

export function AccountLink({ signedIn }: { signedIn: boolean }) {
  return (
    <Link to={signedIn ? "/conta" : "/auth"} className={style}>
      <CircleUserRound aria-hidden="true" size={20} />
      {signedIn ? "Conta" : "Entrar"}
    </Link>
  );
}
