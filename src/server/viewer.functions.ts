import { createServerFn } from "@tanstack/react-start";
import { setResponseHeader } from "@tanstack/react-start/server";
import type { Viewer } from "~/domain/auth/viewer";
import type { Area } from "~/domain/taxonomy";
import { createSupabase, hasSessionCookie } from "./supabase";

export const getViewer = createServerFn({ method: "GET" }).handler(async (): Promise<Viewer> => {
  const supabase = createSupabase();
  if (!supabase) return { status: "indisponivel" };
  if (!hasSessionCookie()) return { status: "anonimo" };
  setResponseHeader("Cache-Control", "private, no-store");

  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) return { status: "anonimo" };
  const { data: row, error } = await supabase.rpc("my_profile");
  if (error) throw new Error("Não foi possível carregar o perfil.");
  // Conta sem perfil (excluída em outro aparelho) é tratada como visitante.
  if (!row?.username) return { status: "anonimo" };

  const { data: roles } = await supabase
    .from("user_roles")
    .select("role")
    .eq("user_id", auth.user.id);
  const has = (role: string) => roles?.some((item) => item.role === role) ?? false;

  return {
    status: "logado",
    email: auth.user.email ?? "",
    role: has("admin") ? "admin" : has("moderator") ? "moderator" : null,
    profile: {
      username: row.username,
      displayName: row.display_name ?? "Estudante",
      school: row.school ?? "",
      state: row.state ?? "",
      grade: row.grade ?? "",
      bio: row.bio ?? "",
      interests: (row.interests ?? []) as Area[],
      ageRange: row.age_range,
      isPublic: row.is_public ?? false,
    },
  };
});
