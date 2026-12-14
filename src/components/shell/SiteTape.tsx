import { buildLeaderboard, getAchievements, getEvents, getSettings } from "@/lib/data/repo";
import { sortListings } from "@/lib/market";
import { buildTape } from "@/lib/tape";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { TickerTape } from "./TickerTape";

/** The ticker tape for every page, fed from the same cached data as the home page. */
export async function SiteTape() {
  const [settings, events, achievements] = await Promise.all([getSettings(), getEvents(), getAchievements()]);
  const listings = sortListings(events.filter((e) => e.kind !== "recruitment"));
  return <TickerTape items={buildTape(settings, listings, buildLeaderboard(achievements), isSupabaseConfigured())} />;
}
