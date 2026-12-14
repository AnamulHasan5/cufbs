import type { TapeItem } from "@/components/shell/TickerTape";
import { tickerOf } from "./market";
import { formatBoardDate } from "./time";
import type { ClubEvent, LeaderboardRow, SiteSettings } from "./types";

const RECRUITMENT_MOVE: Record<SiteSettings["recruitment"]["status"], { move: string; up: boolean }> = {
  upcoming: { move: "OPENING SOON", up: true },
  open: { move: "REG OPEN", up: true },
  interviews: { move: "INTERVIEWS ON", up: true },
  closed: { move: "CLOSED", up: false },
};

function eventItem(e: ClubEvent): TapeItem {
  if (e.concluded) return { symbol: tickerOf(e.title), name: e.title, move: "CONCLUDED", up: false };
  if (e.deadline) return { symbol: tickerOf(e.title), name: e.title, move: `REG TO ${formatBoardDate(e.deadline)}`, up: true };
  if (e.startsAt) return { symbol: tickerOf(e.title), name: e.title, move: formatBoardDate(e.startsAt), up: true };
  return { symbol: tickerOf(e.title), name: e.title, move: "DATE TBA", up: true };
}

/** News for the ticker tape, built only from what the site already knows. No clock, so it caches. */
export function buildTape(
  settings: SiteSettings,
  events: readonly ClubEvent[],
  board: readonly LeaderboardRow[],
  teammatesConfigured: boolean,
): TapeItem[] {
  const recruitment: TapeItem = { symbol: "RCRT", name: settings.recruitment.title, ...RECRUITMENT_MOVE[settings.recruitment.status] };
  const teammates: TapeItem = { symbol: "TMMT", name: "Teammate board", move: teammatesConfigured ? "MEMBERS ONLY" : "NOT OPEN YET", up: false };
  const leader = board[0];
  const lead: TapeItem[] = leader
    ? [{ symbol: "LEAD", name: leader.holder, move: `${leader.points.toLocaleString("en")} PTS`, up: true }]
    : [];
  return [recruitment, ...events.map(eventItem), teammates, ...lead];
}
