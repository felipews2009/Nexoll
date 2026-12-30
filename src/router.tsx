import { createRouter } from "@tanstack/react-router";
import { ErrorState } from "~/components/layout/ErrorState";
import { NotFoundState } from "~/components/layout/NotFoundState";
import { routeTree } from "./routeTree.gen";

export function getRouter() {
  return createRouter({
    routeTree,
    scrollRestoration: true,
    defaultPreload: "intent",
    defaultErrorComponent: ErrorState,
    defaultNotFoundComponent: NotFoundState,
  });
}

declare module "@tanstack/react-router" {
  interface Register {
    router: ReturnType<typeof getRouter>;
  }
}
