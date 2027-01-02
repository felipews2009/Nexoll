import { Link } from "@tanstack/react-router";
import type { StaffRole } from "~/domain/auth/viewer";
import { navigationFor } from "./navigation";

export function BottomNav({ role, signedIn }: { role: StaffRole; signedIn: boolean }) {
  return (
    <nav
      aria-label="Principal"
      className="fixed inset-x-0 bottom-0 z-30 border-t border-border bg-surface pb-[env(safe-area-inset-bottom)] md:hidden"
    >
      <ul className={`grid ${role ? "grid-cols-5" : "grid-cols-4"}`}>
        {navigationFor(role, signedIn).map(({ to, label, Icon }) => (
          <li key={to}>
            <Link
              to={to}
              activeOptions={{ exact: to === "/" }}
              className="flex min-h-14 flex-col items-center justify-center gap-1 border-t-4 border-transparent text-xs font-medium text-text-muted aria-[current=page]:border-accent aria-[current=page]:text-text"
            >
              <Icon aria-hidden="true" size={20} />
              {label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
