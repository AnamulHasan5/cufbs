/**
 * Read access for public content. Reads Supabase when it is configured and falls
 * back to the seed content otherwise, so the site always renders.
 */
import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { createPublicClient } from "../supabase/server";
import type { Achievement, ClubEvent, LeaderboardRow, PanelMember, SiteSettings } from "../types";
import { achievementRow, eventRow, panelRow, parseRows, settingsRow } from "./rows";
import { SEED_EVENTS, SEED_PANEL, SEED_SETTINGS } from "./seed";

function logFailure(what: string, error: unknown): void {
  console.error(`[data] ${what} failed`, error);
}

export async function getSettings(): Promise<SiteSettings> {
  "use cache";
  cacheLife("minutes");
  cacheTag("settings");
  const db = createPublicClient();
  if (!db) return SEED_SETTINGS;
  const { data, error } = await db.from("site_settings").select("season, recruitment").eq("id", 1).maybeSingle();
  if (error || !data) {
    if (error) logFailure("settings", error);
    return SEED_SETTINGS;
  }
  const parsed = settingsRow.safeParse(data);
  return parsed.success ? parsed.data : SEED_SETTINGS;
}

export async function getEvents(): Promise<readonly ClubEvent[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag("events");
  const db = createPublicClient();
  if (!db) return SEED_EVENTS;
  const { data, error } = await db
    .from("events")
    .select("id, slug, title, kind, starts_at, deadline, venue, summary, body, register_url, cover_image, team_size, concluded")
    .eq("published", true);
  if (error) {
    logFailure("events", error);
    return SEED_EVENTS;
  }
  return parseRows(eventRow, data, "event");
}

export async function getEvent(slug: string): Promise<ClubEvent | null> {
  const events = await getEvents();
  return events.find((e) => e.slug === slug) ?? null;
}

export async function getPanel(): Promise<readonly PanelMember[]> {
  "use cache";
  cacheLife("hours");
  cacheTag("panel");
  const db = createPublicClient();
  if (!db) return SEED_PANEL;
  const { data, error } = await db.from("panel_members").select("id, name, role, session, photo, sort_order").order("sort_order");
  if (error) {
    logFailure("panel", error);
    return [];
  }
  return parseRows(panelRow, data, "panel");
}

export async function getAchievements(): Promise<readonly Achievement[]> {
  "use cache";
  cacheLife("hours");
  cacheTag("achievements");
  const db = createPublicClient();
  if (!db) return [];
  const { data, error } = await db.from("achievements").select("id, holder, title, event, placing, points, year");
  if (error) {
    logFailure("achievements", error);
    return [];
  }
  return parseRows(achievementRow, data, "achievement");
}

/** Sums points per holder, highest first. Pure, so it is easy to test. */
export function buildLeaderboard(achievements: readonly Achievement[]): LeaderboardRow[] {
  const byHolder = achievements.reduce<Map<string, LeaderboardRow & { latestYear: number }>>((acc, a) => {
    const prev = acc.get(a.holder);
    const isWin = a.placing === "1st";
    const next = prev
      ? {
          ...prev,
          points: prev.points + a.points,
          wins: prev.wins + (isWin ? 1 : 0),
          latest: a.year >= prev.latestYear ? `${a.title}, ${a.event}` : prev.latest,
          latestYear: Math.max(prev.latestYear, a.year),
          sample: prev.sample || a.sample,
        }
      : { holder: a.holder, points: a.points, wins: isWin ? 1 : 0, latest: `${a.title}, ${a.event}`, latestYear: a.year, sample: a.sample };
    return new Map(acc).set(a.holder, next);
  }, new Map());
  return [...byHolder.values()]
    .map(({ holder, points, wins, latest, sample }) => ({ holder, points, wins, latest, sample }))
    .sort((a, b) => b.points - a.points || b.wins - a.wins || a.holder.localeCompare(b.holder));
}

