import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import type { AgeRange } from "~/domain/auth/age";
import { unexpectedError } from "~/domain/auth/messages";
import type { ContentStatus } from "~/domain/community/community";
import { adminOnly } from "./admin";
import { isStaff, userAction, writeError } from "./community";
import { done, fail, withUser } from "./session";

export const managePageSize = 20;

export type ManagedUser = {
  id: string;
  username: string;
  displayName: string;
  ageRange: AgeRange | null;
  createdAt: string;
  role: string;
  suspendedReason: string | null;
};
export type UserPage = { users: ManagedUser[]; total: number };

type ListSearch = { q: string; pagina: number };

export const getUsers = createServerFn({ method: "GET" })
  .validator((input: ListSearch) => input)
  .handler(async ({ data }): Promise<UserPage | null> => {
    const result = await adminOnly<UserPage>(async (supabase) => {
      const { data: rows, error } = await supabase.rpc("admin_list_users", {
        p_query: data.q.slice(0, 80),
        p_page: data.pagina,
      });
      if (error) return fail(unexpectedError);
      return {
        ok: true,
        data: {
          total: Number(rows[0]?.total_count ?? 0),
          users: rows.map((row) => ({
            id: row.id,
            username: row.username,
            displayName: row.display_name,
            ageRange: row.age_range,
            createdAt: row.created_at,
            role: row.role,
            suspendedReason: row.suspended_reason,
          })),
        },
      };
    });
    return result.ok ? result.data : null;
  });

const userChange = z.discriminatedUnion("change", [
  z.object({ change: z.literal("moderator"), id: z.uuid(), on: z.boolean() }),
  z.object({
    change: z.literal("suspension"),
    id: z.uuid(),
    on: z.boolean(),
    reason: z.string().trim().max(500),
  }),
]);

export const changeUser = createServerFn({ method: "POST" })
  .validator((input: z.input<typeof userChange>) => input)
  .handler(({ data }) =>
    userAction(userChange, data, async (supabase, _userId, input) => {
      if (input.change === "suspension" && input.on && input.reason.length < 3) {
        return fail("Escreva o motivo da suspensão.");
      }
      const { error } =
        input.change === "moderator"
          ? await supabase.rpc("admin_set_moderator", { p_user: input.id, p_on: input.on })
          : await supabase.rpc("admin_set_suspension", {
              p_user: input.id,
              p_on: input.on,
              p_reason: input.reason,
            });
      return error ? writeError(error) : done;
    }),
  );

export type ManagedContent = {
  id: string;
  kind: "post" | "comment";
  title: string;
  body: string;
  status: ContentStatus;
  heldReason: string | null;
  seen: string;
};
export type ContentPage = { admin: boolean; items: ManagedContent[]; hasNext: boolean };

type ContentSearch = { tipo: "post" | "comment"; pagina: number };

/** Devolve null para quem não modera. */
export const getContent = createServerFn({ method: "GET" })
  .validator((input: ContentSearch) => input)
  .handler(async ({ data }): Promise<ContentPage | null> => {
    const result = await withUser<ContentPage | null>(async (supabase, { id }) => {
      if (!(await isStaff(supabase, id))) return { ok: true, data: null };
      const roles = await supabase.from("user_roles").select("role").eq("user_id", id);
      const from = (data.pagina - 1) * managePageSize;
      const to = from + managePageSize;
      const found =
        data.tipo === "post"
          ? await supabase
              .from("posts")
              .select("id, title, body, status, held_reason, updated_at")
              .order("created_at", { ascending: false })
              .range(from, to)
          : await supabase
              .from("comments")
              .select("id, body, status, held_reason, updated_at")
              .order("created_at", { ascending: false })
              .range(from, to);
      if (found.error) return fail(unexpectedError);
      return {
        ok: true,
        data: {
          admin: roles.data?.some((row) => row.role === "admin") ?? false,
          hasNext: found.data.length > managePageSize,
          items: found.data.slice(0, managePageSize).map((row) => ({
            id: row.id,
            kind: data.tipo,
            title: "title" in row ? String(row.title) : "Comentário",
            body: row.body,
            status: row.status,
            heldReason: row.held_reason,
            seen: row.updated_at,
          })),
        },
      };
    });
    if (!result.ok) throw new Error(result.message);
    return result.data;
  });
