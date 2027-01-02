import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { unexpectedError } from "~/domain/auth/messages";
import {
  defaultSettings,
  type NewItem,
  type ReminderRead,
  type ReminderSettings,
} from "~/domain/shelf/tracking";
import { todaySaoPaulo } from "~/domain/shelf/month";
import { done, fail, withUser, type Result } from "./session";

export type DateChange = {
  id: number;
  opportunityId: string;
  field: string;
  oldDate: string | null;
  newDate: string | null;
};
export type Tracking = {
  today: string;
  settings: ReminderSettings;
  reads: ReminderRead[];
  recent: NewItem[];
  recentTotal: number;
  changes: DateChange[];
};

const week = 7 * 86_400_000;

export const getTracking = createServerFn({ method: "GET" }).handler(
  async (): Promise<Tracking> => {
    const result = await withUser<Tracking>(async (supabase, { id }) => {
      const now = new Date();
      const since = new Date(now.getTime() - week).toISOString();
      const [settings, reads, recent, changes] = await Promise.all([
        supabase
          .from("reminder_settings")
          .select("enabled, seven, three, one")
          .eq("user_id", id)
          .maybeSingle(),
        supabase.from("reminder_reads").select("opportunity_id, deadline, days").eq("user_id", id),
        supabase
          .from("catalog_view")
          .select("id, slug, title, category, areas", { count: "exact" })
          .gte("created_at", since)
          .neq("status", "encerrado")
          .order("created_at", { ascending: false })
          .limit(100),
        // O RLS só mostra oportunidades publicadas; a estante filtra as salvas.
        supabase
          .from("date_changes")
          .select("id, opportunity_id, field, old_date, new_date")
          .gte("changed_at", since)
          .order("changed_at", { ascending: false })
          .limit(200),
      ]);
      if (settings.error || reads.error || recent.error || changes.error) {
        return fail("Não foi possível carregar os seus prazos.");
      }
      return {
        ok: true,
        data: {
          today: todaySaoPaulo(now),
          settings: settings.data ?? defaultSettings,
          reads: reads.data.map((row) => ({
            opportunityId: row.opportunity_id,
            deadline: row.deadline,
            days: row.days,
          })),
          recent: recent.data.flatMap((row) =>
            row.id && row.slug && row.title && row.category
              ? [
                  {
                    id: row.id,
                    slug: row.slug,
                    title: row.title,
                    category: row.category,
                    areas: row.areas ?? [],
                  },
                ]
              : [],
          ),
          recentTotal: recent.count ?? 0,
          changes: changes.data.map((row) => ({
            id: row.id,
            opportunityId: row.opportunity_id,
            field: row.field,
            oldDate: row.old_date,
            newDate: row.new_date,
          })),
        },
      };
    });
    if (!result.ok) throw new Error(result.message);
    return result.data;
  },
);

const settingsSchema = z.object({
  enabled: z.boolean(),
  seven: z.boolean(),
  three: z.boolean(),
  one: z.boolean(),
});

export const saveReminderSettings = createServerFn({ method: "POST" })
  .validator(settingsSchema)
  .handler(async ({ data }): Promise<Result> =>
    withUser(async (supabase, { id }) => {
      const { error } = await supabase
        .from("reminder_settings")
        .upsert({ user_id: id, ...data }, { onConflict: "user_id" });
      return error ? fail(unexpectedError) : done;
    }),
  );

const readSchema = z.object({
  opportunityId: z.uuid(),
  deadline: z.iso.date(),
  days: z.union([z.literal(1), z.literal(3), z.literal(7)]),
});

export const dismissReminder = createServerFn({ method: "POST" })
  .validator(readSchema)
  .handler(async ({ data }): Promise<Result> =>
    withUser(async (supabase, { id }) => {
      const { error } = await supabase.from("reminder_reads").insert({
        user_id: id,
        opportunity_id: data.opportunityId,
        deadline: data.deadline,
        days: data.days,
      });
      // Já estava dispensado: é o que a pessoa queria.
      if (error && error.code !== "23505") return fail(unexpectedError);
      return done;
    }),
  );
