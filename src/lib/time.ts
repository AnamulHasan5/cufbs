import { SITE } from "./site";
import type { ClubEvent } from "./types";

export type DepartureStatus = "boarding" | "on-time" | "date-tba" | "departed";

const HOUR = 3_600_000;
const DAY = 24 * HOUR;

/** The moment that matters for a row: its registration deadline, else its start. */
export function cutoffOf(event: Pick<ClubEvent, "deadline" | "startsAt">): string | null {
  return event.deadline ?? event.startsAt;
}

/** Board status for an event at a given moment. "Boarding" means closing within 7 days. */
export function departureStatus(
  event: Pick<ClubEvent, "deadline" | "startsAt" | "concluded">,
  now: number,
): DepartureStatus {
  if (event.concluded) return "departed";
  const cutoff = cutoffOf(event);
  if (!cutoff) return "date-tba";
  const remaining = Date.parse(cutoff) - now;
  if (remaining <= 0) return "departed";
  if (remaining <= 7 * DAY) return "boarding";
  return "on-time";
}

export interface CountdownParts {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  done: boolean;
}

export function countdownParts(target: string, now: number): CountdownParts {
  const remaining = Math.max(0, Date.parse(target) - now);
  return {
    days: Math.floor(remaining / DAY),
    hours: Math.floor((remaining % DAY) / HOUR),
    minutes: Math.floor((remaining % HOUR) / 60_000),
    seconds: Math.floor((remaining % 60_000) / 1000),
    done: remaining === 0,
  };
}

const dateFmt = new Intl.DateTimeFormat("en-GB", {
  timeZone: SITE.timeZone,
  day: "numeric",
  month: "short",
  year: "numeric",
});

const clockFmt = new Intl.DateTimeFormat("en-GB", {
  timeZone: SITE.timeZone,
  hour: "2-digit",
  minute: "2-digit",
  hour12: false,
});

const boardDateFmt = new Intl.DateTimeFormat("en-GB", {
  timeZone: SITE.timeZone,
  day: "2-digit",
  month: "short",
});

export function formatDate(iso: string | null): string {
  return iso ? dateFmt.format(new Date(iso)) : "Date to be announced";
}

export function formatClock(iso: string | null): string {
  return iso ? clockFmt.format(new Date(iso)) : "--:--";
}

export function formatBoardDate(iso: string | null): string {
  return iso ? boardDateFmt.format(new Date(iso)).toUpperCase() : "TBA";
}

export function pad2(n: number): string {
  return n.toString().padStart(2, "0");
}
