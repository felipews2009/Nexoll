import { createServerFn } from "@tanstack/react-start";
import { createSupabase } from "./supabase";

export const getPublicProfile = createServerFn({ method: "GET" })
  .validator((username: string) => username)
  .handler(async ({ data }) => {
    const supabase = createSupabase();
    if (!supabase || !/^[a-z0-9_]{3,40}$/.test(data)) return null;
    // is_public explícito: sem ele, o dono veria o próprio perfil privado nesta página.
    const { data: profile, error } = await supabase
      .from("profiles")
      .select("username, display_name, school, state, grade, bio, interests")
      .eq("username", data)
      .eq("is_public", true)
      .maybeSingle();
    if (error) throw new Error("Não foi possível carregar o perfil.");
    return profile;
  });
