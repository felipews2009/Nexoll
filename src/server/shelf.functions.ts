import { createServerFn } from "@tanstack/react-start";
import {
  entrySchema,
  goalSchema,
  goalToggleSchema,
  idSchema,
  saveSchema,
  statusSchema,
} from "~/domain/shelf/shelf";
import type { Area, Category } from "~/domain/taxonomy";
import type { ShelfItem } from "~/domain/shelf/summary";
import { unexpectedError } from "~/domain/auth/messages";
import { done, fail, withUser, type Result } from "./session";
import { createSupabase, hasSessionCookie } from "./supabase";

export type Collection = { id: string; name: string };
export type ShelfEntry = ShelfItem & {
  collectionIds: string[];
  opportunityId: string;
  category: Category | null;
  areas: Area[];
  result: string;
  year: number | null;
  certificateUrl: string;
};
export type Goal = { id: string; title: string; completed: boolean };
export type Followed = { id: string; username: string | null; displayName: string | null };
export type Shelf = {
  entries: ShelfEntry[];
  collections: Collection[];
  goals: Goal[];
  following: Followed[];
};

const loadError = "Não foi possível carregar a sua estante.";

export const getShelf = createServerFn({ method: "GET" }).handler(async (): Promise<Shelf> => {
  const result = await withUser<Shelf>(async (supabase, { id }) => {
    const [entries, goals, follows, collections, members] = await Promise.all([
      supabase
        .from("shelf_entries")
        .select("id, status, result, year, certificate_url, opportunity_id")
        .eq("user_id", id)
        .order("created_at"),
      supabase.from("goals").select("id, title, completed").eq("user_id", id).order("created_at"),
      supabase.from("follows").select("followed_id").eq("follower_id", id),
      supabase.from("shelf_collections").select("id, name").eq("user_id", id).order("name"),
      supabase.from("collection_entries").select("collection_id, entry_id").eq("user_id", id),
    ]);
    if (entries.error || goals.error || follows.error || collections.error || members.error) {
      return fail(loadError);
    }

    const opportunityIds = entries.data.map((entry) => entry.opportunity_id);
    const followedIds = follows.data.map((follow) => follow.followed_id);
    const [opportunities, profiles, catalog] = await Promise.all([
      supabase.from("opportunities").select("id, title, slug").in("id", opportunityIds),
      supabase.from("profiles").select("id, username, display_name").in("id", followedIds),
      supabase
        .from("catalog_view")
        .select(
          "id, status, registration_opens_at, registration_deadline, days_left, category, areas",
        )
        .in("id", opportunityIds),
    ]);
    if (opportunities.error || profiles.error || catalog.error) return fail(loadError);

    return {
      ok: true,
      data: {
        entries: entries.data.map((entry) => {
          const opportunity = opportunities.data.find((o) => o.id === entry.opportunity_id);
          const dates = catalog.data.find((o) => o.id === entry.opportunity_id);
          return {
            id: entry.id,
            progress: entry.status,
            collectionIds: members.data
              .filter((member) => member.entry_id === entry.id)
              .map((member) => member.collection_id),
            opportunityId: entry.opportunity_id,
            category: dates?.category ?? null,
            areas: dates?.areas ?? [],
            result: entry.result ?? "",
            year: entry.year,
            certificateUrl: entry.certificate_url ?? "",
            title: opportunity?.title ?? "Oportunidade fora do catálogo",
            slug: opportunity?.slug ?? null,
            status: dates?.status ?? null,
            opens: dates?.registration_opens_at ?? null,
            deadline: dates?.registration_deadline ?? null,
            daysLeft: dates?.days_left ?? null,
          };
        }),
        collections: collections.data,
        goals: goals.data,
        following: followedIds.map((followedId) => {
          const profile = profiles.data.find((p) => p.id === followedId);
          return {
            id: followedId,
            username: profile?.username ?? null,
            displayName: profile?.display_name ?? null,
          };
        }),
      },
    };
  });
  if (!result.ok) throw new Error(result.message);
  return result.data;
});

/** Para o botão da página da oportunidade. */
export const getSavedState = createServerFn({ method: "GET" })
  .validator(saveSchema)
  .handler(async ({ data }): Promise<{ signedIn: boolean; saved: boolean }> => {
    if (!createSupabase() || !hasSessionCookie()) return { signedIn: false, saved: false };
    const result = await withUser<boolean>(async (supabase, { id }) => {
      const { data: rows, error } = await supabase
        .from("shelf_entries")
        .select("edition_id")
        .eq("user_id", id)
        .eq("opportunity_id", data.opportunityId);
      if (error) return fail(unexpectedError);
      return { ok: true, data: rows.some((row) => row.edition_id === data.editionId) };
    });
    return result.ok ? { signedIn: true, saved: result.data } : { signedIn: false, saved: false };
  });

export const saveToShelf = createServerFn({ method: "POST" })
  .validator(saveSchema)
  .handler(async ({ data }): Promise<Result> =>
    withUser(async (supabase, { id }) => {
      const { error } = await supabase.from("shelf_entries").insert({
        user_id: id,
        opportunity_id: data.opportunityId,
        edition_id: data.editionId,
        status: "interesse",
      });
      // Já estava salva: o resultado que a pessoa queria.
      if (error && error.code !== "23505") return fail(unexpectedError);
      return done;
    }),
  );

export const updateEntry = createServerFn({ method: "POST" })
  .validator((input: Record<string, unknown>) => input)
  .handler(async ({ data }): Promise<Result> => {
    const parsed = entrySchema.safeParse(data);
    if (!parsed.success) return fail(parsed.error.issues[0]?.message ?? unexpectedError);
    const entry = parsed.data;
    return withUser(async (supabase, { id }) => {
      const { error } = await supabase
        .from("shelf_entries")
        .update({
          result: entry.result || null,
          year: entry.year ? Number(entry.year) : null,
          certificate_url: entry.certificateUrl || null,
        })
        .eq("id", entry.id)
        .eq("user_id", id);
      return error ? fail(unexpectedError) : done;
    });
  });

export const setStatus = createServerFn({ method: "POST" })
  .validator(statusSchema)
  .handler(async ({ data }): Promise<Result> =>
    withUser(async (supabase, { id }) => {
      const { error } = await supabase
        .from("shelf_entries")
        .update({ status: data.status })
        .eq("id", data.id)
        .eq("user_id", id);
      return error ? fail(unexpectedError) : done;
    }),
  );

export const removeEntry = createServerFn({ method: "POST" })
  .validator(idSchema)
  .handler(async ({ data }): Promise<Result> =>
    withUser(async (supabase, { id }) => {
      const { error } = await supabase
        .from("shelf_entries")
        .delete()
        .eq("id", data.id)
        .eq("user_id", id);
      return error ? fail(unexpectedError) : done;
    }),
  );

export const addGoal = createServerFn({ method: "POST" })
  .validator((input: Record<string, unknown>) => input)
  .handler(async ({ data }): Promise<Result> => {
    const parsed = goalSchema.safeParse(data);
    if (!parsed.success) return fail(parsed.error.issues[0]?.message ?? unexpectedError);
    return withUser(async (supabase, { id }) => {
      const { error } = await supabase
        .from("goals")
        .insert({ user_id: id, title: parsed.data.title });
      return error ? fail(unexpectedError) : done;
    });
  });

export const toggleGoal = createServerFn({ method: "POST" })
  .validator(goalToggleSchema)
  .handler(async ({ data }): Promise<Result> =>
    withUser(async (supabase, { id }) => {
      const { error } = await supabase
        .from("goals")
        .update({ completed: data.completed })
        .eq("id", data.id)
        .eq("user_id", id);
      return error ? fail(unexpectedError) : done;
    }),
  );

export const removeGoal = createServerFn({ method: "POST" })
  .validator(idSchema)
  .handler(async ({ data }): Promise<Result> =>
    withUser(async (supabase, { id }) => {
      const { error } = await supabase.from("goals").delete().eq("id", data.id).eq("user_id", id);
      return error ? fail(unexpectedError) : done;
    }),
  );
