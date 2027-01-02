import { Link } from "@tanstack/react-router";
import { AccountLink } from "./AccountLink";
import { Brand } from "./Brand";
import type { StaffRole } from "~/domain/auth/viewer";
import { navigationFor } from "./navigation";
import { ThemeMenu } from "./ThemeMenu";

export function SiteHeader({ signedIn, role }: { signedIn: boolean; role: StaffRole }) {
  return (
    <header className="border-b border-border bg-surface">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-2">
        <Brand />
        <nav aria-label="Principal" className="hidden md:block">
          <ul className="flex gap-1">
            {navigationFor(role, signedIn).map(({ to, label }) => (
              <li key={to}>
                <Link
                  to={to}
                  activeOptions={{ exact: to === "/" }}
                  className="inline-flex min-h-11 items-center rounded-lg px-4 font-medium text-text-muted hover:bg-surface-muted aria-[current=page]:bg-surface-muted aria-[current=page]:text-text"
                >
                  {label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <div className="flex items-center gap-1">
          <AccountLink signedIn={signedIn} />
          <ThemeMenu />
        </div>
      </div>
    </header>
  );
}
