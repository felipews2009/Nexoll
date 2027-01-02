import { createRootRoute, HeadContent, Outlet, Scripts } from "@tanstack/react-router";
import type { ReactNode } from "react";
import { AppShell } from "~/components/layout/AppShell";
import { ErrorState } from "~/components/layout/ErrorState";
import { NotFoundState } from "~/components/layout/NotFoundState";
import { themeBootScript } from "~/lib/theme";
import { getViewer } from "~/server/viewer.functions";
import appCss from "~/styles/base.css?url";

export const Route = createRootRoute({
  head: () => ({
    meta: [
      // Padrão para páginas sem título próprio, como a 404.
      { title: "Nexoll" },
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1, viewport-fit=cover" },
      // Comprova no Google Search Console que o site é nosso. Não é segredo; não remover.
      { name: "google-site-verification", content: "ubGOkp3BTvuji-YbPJFR21wAzcnX0J7k9ABXyWVt3dY" },
    ],
    links: [
      { rel: "stylesheet", href: appCss },
      { rel: "icon", href: "/favicon.svg", type: "image/svg+xml" },
      { rel: "apple-touch-icon", href: "/apple-touch-icon.png" },
    ],
    scripts: [{ children: themeBootScript }],
  }),
  // O cabeçalho não pode derrubar a página se o servidor de contas falhar.
  loader: () =>
    getViewer()
      .then((viewer) => ({
        signedIn: viewer.status === "logado",
        role: viewer.status === "logado" ? viewer.role : null,
      }))
      .catch(() => ({ signedIn: false, role: null })),
  staleTime: 60_000,
  shellComponent: Document,
  component: Root,
  errorComponent: () => (
    <AppShell>
      <ErrorState />
    </AppShell>
  ),
  notFoundComponent: NotFoundState,
});

function Document({ children }: { children: ReactNode }) {
  return (
    <html lang="pt-BR" suppressHydrationWarning>
      <head>
        <HeadContent />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  );
}

function Root() {
  const { signedIn, role } = Route.useLoaderData();
  return (
    <AppShell signedIn={signedIn} role={role}>
      <Outlet />
    </AppShell>
  );
}
