/**
 * The "exchange" vocabulary of the site: ticker symbols, listing status and the
 * small decorative charts. Everything here is pure, so it renders the same on the
 * server and in the browser.
 */
import { cutoffOf } from "./time";
import type { ClubEvent, EventKind, RecruitmentInfo, TeammatePost } from "./types";

export type ListingStatus = "open" | "soon" | "closed";

export const STATUS_LABEL: Record<ListingStatus, string> = {
  open: "Open",
  soon: "Upcoming",
  closed: "Closed",
};

export const KIND_LABEL: Record<EventKind, string> = {
  competition: "Competition",
  workshop: "Workshop",
  session: "Session",
  social: "Social",
  recruitment: "Recruitment",
};

const VOWELS = /[AEIOU]/g;

/** A 3–4 letter symbol for a listing: "Bizsphere Grand Finale" → "BZGF", "Case cracking clinic" → "CCC". */
export function tickerOf(title: string): string {
  const words = title
    .toUpperCase()
    .replace(/[^A-Z0-9 ]/g, " ")
    .split(/\s+/)
    .filter((w) => w.length > 0);
  if (words.length === 0) return "FBS";
  if (words.length >= 3) return words.slice(0, 4).map((w) => w[0]).join("");
  const first = words[0];
  const squeezed = first[0] + first.slice(1).replace(VOWELS, "");
  const tail = words[1] ? words[1][0] : "";
  return (squeezed.slice(0, 4 - tail.length) + tail).padEnd(3, "X");
}

type DatedListing = Pick<ClubEvent, "deadline" | "startsAt" | "concluded">;
const STATUS_ORDER: Record<ListingStatus, number> = { open: 0, soon: 1, closed: 2 };

/** Do not present registration as open until the browser clock is available. */
export function listingStatus(event: DatedListing, now: number | null): ListingStatus {
  if (event.concluded) return "closed";
  const cutoff = Date.parse(cutoffOf(event) ?? "");
  if (now === null || !Number.isFinite(cutoff)) return "soon";
  return now >= cutoff ? "closed" : "open";
}

export function recruitmentIsOpen(recruitment: Pick<RecruitmentInfo, "status" | "opensAt" | "deadline">, now: number | null): boolean {
  if (recruitment.status !== "open" || now === null) return false;
  const opensAt = recruitment.opensAt === null ? -Infinity : Date.parse(recruitment.opensAt);
  const deadline = recruitment.deadline === null ? Infinity : Date.parse(recruitment.deadline);
  return opensAt <= now && now < deadline;
}

/** Open first by nearest cutoff; closed last, most recent first. */
export function sortListings(events: readonly ClubEvent[], now: number | null = null): ClubEvent[] {
  const entries = events.map((event) => ({
    event, status: listingStatus(event, now), time: Date.parse(cutoffOf(event) ?? ""),
  }));
  return entries.sort((a, b) => {
    const rank = STATUS_ORDER[a.status] - STATUS_ORDER[b.status];
    if (rank) return rank;
    const time = (Number.isFinite(a.time) ? a.time : 0) - (Number.isFinite(b.time) ? b.time : 0);
    return (a.status === "closed" ? -time : time) || a.event.title.localeCompare(b.event.title);
  }).map(({ event }) => event);
}

export function nextListing(events: readonly ClubEvent[], now: number | null): ClubEvent | null {
  return sortListings(events, now).find((event) => listingStatus(event, now) === "open") ?? null;
}

function seeded(seed: number): () => number {
  let s = seed % 2147483647 || 1;
  return () => {
    s = (s * 16807) % 2147483647;
    return s / 2147483647;
  };
}

export interface Candle {
  x: number;
  width: number;
  wickX: number;
  top: number;
  height: number;
  high: number;
  low: number;
  up: boolean;
}

/** 36 decorative candles drifting upward, in a 600 × 160 box. */
export function buildCandles(count = 36): Candle[] {
  const rnd = seeded(7);
  const w = 600 / count;
  const step = (acc: { price: number; out: Candle[] }, i: number) => {
    const open = acc.price;
    const target = 40 + i * 2;
    const close = Math.max(20, Math.min(132, open + (rnd() - 0.42) * 20 - (open - target) * 0.25));
    const x = i * w + w * 0.2;
    const candle: Candle = {
      x,
      width: w * 0.6,
      wickX: x + w * 0.3,
      top: 160 - Math.max(open, close),
      height: Math.max(2, Math.abs(close - open)),
      high: 160 - (Math.max(open, close) + 4 + (i % 5)),
      low: 160 - (Math.min(open, close) - 4 - (i % 4)),
      up: close >= open,
    };
    return { price: close, out: [...acc.out, candle] };
  };
  return Array.from({ length: count }, (_, i) => i).reduce(step, { price: 52, out: [] as Candle[] }).out;
}

export interface RoleDemand {
  role: string;
  count: number;
  competitions: readonly string[];
}

/** The roles teams are asking for, most wanted first. */
export function roleDemand(posts: readonly TeammatePost[]): RoleDemand[] {
  const byRole = posts.reduce<ReadonlyMap<string, RoleDemand>>((acc, post) => {
    return post.rolesNeeded.reduce((inner, role) => {
      const prev = inner.get(role);
      const next: RoleDemand = prev
        ? { role, count: prev.count + 1, competitions: [...new Set([...prev.competitions, post.competition])] }
        : { role, count: 1, competitions: [post.competition] };
      return new Map(inner).set(role, next);
    }, acc);
  }, new Map());
  return [...byRole.values()].sort((a, b) => b.count - a.count || a.role.localeCompare(b.role));
}
