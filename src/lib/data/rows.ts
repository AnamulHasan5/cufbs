/** Validates database rows at the boundary and maps them to app types. */
import { z } from "zod";
import type { Achievement, ClubEvent, PanelMember, SiteSettings, TeammatePost } from "../types";

const iso = z.iso.datetime({ offset: true }).nullable();
const httpsUrl = z.url({ protocol: /^https$/ }).nullable();

export const eventRow = z
  .object({
    id: z.string(),
    slug: z.string(),
    title: z.string(),
    kind: z.enum(["competition", "workshop", "session", "social", "recruitment"]),
    starts_at: iso,
    deadline: iso,
    venue: z.string().nullable(),
    summary: z.string(),
    body: z.string(),
    register_url: httpsUrl,
    cover_image: z.string().nullable(),
    team_size: z.string().nullable(),
    concluded: z.boolean(),
  })
  .transform(
    (r): ClubEvent => ({
      id: r.id,
      slug: r.slug,
      title: r.title,
      kind: r.kind,
      startsAt: r.starts_at,
      deadline: r.deadline,
      venue: r.venue,
      summary: r.summary,
      body: r.body,
      registerUrl: r.register_url,
      coverImage: r.cover_image,
      teamSize: r.team_size,
      concluded: r.concluded,
      sample: false,
    }),
  );

export const settingsRow = z
  .object({
    season: z.enum(["recruitment", "events"]),
    recruitment: z.object({
      title: z.string().default("Recruitment"),
      campaign: z.string().default(""),
      status: z.enum(["upcoming", "open", "interviews", "closed"]).default("closed"),
      opensAt: iso.default(null),
      deadline: iso.default(null),
      formUrl: httpsUrl.default(null),
      summary: z.string().default(""),
      steps: z.array(z.string()).default([]),
    }),
  })
  .transform((r): SiteSettings => r);

export const panelRow = z
  .object({
    id: z.string(),
    name: z.string(),
    role: z.string(),
    session: z.string().nullable(),
    photo: z.string().nullable(),
    sort_order: z.number(),
  })
  .transform(
    (r): PanelMember => ({ id: r.id, name: r.name, role: r.role, session: r.session, photo: r.photo, order: r.sort_order, sample: false }),
  );

export const achievementRow = z
  .object({
    id: z.string(),
    holder: z.string(),
    title: z.string(),
    event: z.string(),
    placing: z.string(),
    points: z.number(),
    year: z.number(),
  })
  .transform((r): Achievement => ({ ...r, sample: false }));

export const teammateRow = z
  .object({
    id: z.string(),
    author_id: z.string(),
    competition: z.string(),
    roles_needed: z.array(z.string()),
    note: z.string(),
    contact: z.string(),
    created_at: z.string(),
    author: z.object({ full_name: z.string(), session: z.string().nullable() }).nullable().optional(),
  })
  .transform(
    (r): TeammatePost => ({
      id: r.id,
      authorId: r.author_id,
      authorName: r.author?.full_name || "FBS member",
      authorSession: r.author?.session ?? null,
      competition: r.competition,
      rolesNeeded: r.roles_needed,
      note: r.note,
      contact: r.contact,
      createdAt: r.created_at,
      sample: false,
    }),
  );

/** Parses a list of rows, dropping (and reporting) any that fail validation. */
export function parseRows<T>(schema: z.ZodType<T, unknown>, rows: unknown, label: string): T[] {
  if (!Array.isArray(rows)) return [];
  return rows.flatMap((row) => {
    const parsed = schema.safeParse(row);
    if (parsed.success) return [parsed.data];
    console.error(`[data] dropped invalid ${label} row`, parsed.error.issues);
    return [];
  });
}
