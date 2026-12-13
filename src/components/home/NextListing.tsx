"use client";

import Link from "next/link";
import { Countdown } from "@/components/live/Countdown";
import { nextListing, tickerOf } from "@/lib/market";
import { cutoffOf } from "@/lib/time";
import type { ClubEvent } from "@/lib/types";
import { useNow } from "@/lib/useNow";

interface NextListingProps {
  events: readonly ClubEvent[];
}

/** The hero's "next up" pane: the soonest open listing and a live countdown to its cutoff. */
export function NextListing({ events }: NextListingProps) {
  const now = useNow();
  const next = nextListing(events, now);
  const cutoff = next ? cutoffOf(next) : null;

  if (!next || !cutoff) {
    return (
      <aside className="hero__next pane" aria-label="Next listing">
        <div className="next__head">
          <span className="sym">FBS</span>
          <span className="pill pill--soon">Upcoming</span>
        </div>
        <p className="next__name">No open registrations listed</p>
        <p className="mono dim">Check the events page for updates.</p>
      </aside>
    );
  }

  const closesOnDeadline = next.deadline !== null;
  return (
    <aside className="hero__next pane" aria-label="Next listing">
      <div className="next__head">
        <span className="sym">{tickerOf(next.title)}</span>
        <span className="pill pill--open">Open{next.sample ? " · Sample" : ""}</span>
      </div>
      <p className="next__name">{next.title}</p>
      <p className="mono dim">{closesOnDeadline ? "Registration closes in" : "Starts in"}</p>
      <Countdown target={cutoff} />
      <Link className="btn btn--red btn--block" href={`/events/${next.slug}`}>
        {next.registerUrl ? `Register for ${next.title}` : "See the listing"}
      </Link>
    </aside>
  );
}
