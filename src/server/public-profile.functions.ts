import { createServerFn } from "@tanstack/react-start";
import { setResponseHeader } from "@tanstack/react-start/server";
import { createSupabase, hasSessionCookie } from "./supabase";

export type Award = {
  id: string;
  title: string;
  slug: string | null;
  result: string;
  year: number | null;
  certificateUrl: string;
  applause: number;
  applauded: boolean;
};

const loadError = "Não foi possível carregar o perfil.";

export const getPublicProfile = createServerFn({ method: "GET" })
  .validator((username: string) => username)
  .handler(async ({ data }) => {
    const supabase = createSupabase();
    if (!supabase || !/^[a-z0-9_]{3,40}$/.test(data)) return null;
    // is_public explícito: sem ele, o dono veria o próprio perfil privado nesta página.
    const { data: profile, error } = await supabase
      .from("profiles")
      .select("id, username, display_name, school, state, grade, bio, interests")
      .eq("username", data)
      .eq("is_public", true)
      .maybeSingle();
    if (error) throw new Error(loadError);
    if (!profile) return null;

    let viewerId: string | null = null;
    if (hasSessionCookie()) {
      setResponseHeader("Cache-Control", "private, no-store");
      viewerId = (await supabase.auth.getUser()).data.user?.id ?? null;
    }

    const entries = await supabase
      .from("shelf_entries")
      .select("id, result, year, certificate_url, opportunity_id")
      .eq("user_id", profile.id)
      .eq("stage", "conquistas")
      .order("created_at");
    if (entries.error) throw new Error(loadError);
    const ids = entries.data.map((entry) => entry.id);

    const [opportunities, counts, mine, follow] = await Promise.all([
      supabase
        .from("opportunities")
        .select("id, title, slug")
        .in(
          "id",
          entries.data.map((entry) => entry.opportunity_id),
        ),
      supabase.rpc("applause_counts", { p_entries: ids }),
      viewerId
        ? supabase.from("achievement_applause").select("entry_id").eq("user_id", viewerId)
        : null,
      viewerId
        ? supabase
            .from("follows")
            .select("followed_id")
            .eq("follower_id", viewerId)
            .eq("followed_id", profile.id)
        : null,
    ]);
    if (opportunities.error || counts.error || mine?.error || follow?.error) {
      throw new Error(loadError);
    }

    const awards: Award[] = entries.data.map((entry) => {
      const opportunity = opportunities.data.find((o) => o.id === entry.opportunity_id);
      return {
        id: entry.id,
        title: opportunity?.title ?? "Oportunidade fora do catálogo",
        slug: opportunity?.slug ?? null,
        result: entry.result ?? "",
        year: entry.year,
        certificateUrl: entry.certificate_url ?? "",
        applause: Number(counts.data.find((c) => c.entry_id === entry.id)?.total ?? 0),
        applauded: mine?.data?.some((a) => a.entry_id === entry.id) ?? false,
      };
    });

    return {
      ...profile,
      awards,
      signedIn: viewerId !== null,
      isOwn: viewerId === profile.id,
      following: (follow?.data?.length ?? 0) > 0,
    };
  });
