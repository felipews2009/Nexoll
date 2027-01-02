import type { ReactNode } from "react";
import type { StaffRole } from "~/domain/auth/viewer";
import { BottomNav } from "./BottomNav";
import { SiteFooter } from "./SiteFooter";
import { SiteHeader } from "./SiteHeader";
import { SkipLink } from "./SkipLink";

type Props = { children: ReactNode; signedIn?: boolean; role?: StaffRole };

export function AppShell({ children, signedIn = false, role = null }: Props) {
  return (
    <div className="flex min-h-dvh flex-col pb-20 md:pb-0">
      <SkipLink />
      <SiteHeader signedIn={signedIn} role={role} />
      <main id="conteudo" tabIndex={-1} className="mx-auto w-full max-w-6xl grow px-4 py-8">
        {children}
      </main>
      <SiteFooter />
      <BottomNav role={role} signedIn={signedIn} />
    </div>
  );
}
