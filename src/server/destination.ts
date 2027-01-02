import { deleteCookie, getCookie, setCookie } from "@tanstack/react-start/server";
import { safeNext } from "~/domain/auth/redirect";
import { requestOrigin } from "./supabase";

const name = "nexoll-destino";

/**
 * Lembra para onde a pessoa queria ir enquanto ela confirma o e-mail. O link do
 * e-mail pode trazer um destino fixo, então o destino fica neste aparelho.
 */
export function rememberDestination(next: string) {
  if (next === "/conta") return;
  setCookie(name, next, {
    path: "/",
    httpOnly: true,
    sameSite: "lax",
    secure: requestOrigin().startsWith("https:"),
    maxAge: 60 * 60 * 24,
  });
}

export function takeDestination() {
  const value = getCookie(name);
  if (!value) return null;
  deleteCookie(name, { path: "/" });
  return safeNext(value);
}
