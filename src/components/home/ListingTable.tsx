"use client";

import Link from "next/link";
import { useState, type ReactNode } from "react";
import { KIND_LABEL, listingStatus, sortListings, STATUS_LABEL, tickerOf, type ListingStatus } from "@/lib/market";
import { countdownParts, cutoffOf, formatBoardDate, pad2 } from "@/lib/time";
import type { ClubEvent } from "@/lib/types";
import { useNow } from "@/lib/useNow";

type Filter = "all" | ListingStatus;

const FILTERS: readonly { id: Filter; label: string }[] = [
  { id: "all", label: "All" },
  { id: "open", label: "Open" },
  { id: "soon", label: "Upcoming" },
  { id: "closed", label: "Closed" },
];

interface ListingTableProps {
  events: readonly ClubEvent[];
  label: string;
  /** Section heading; leave out on a page whose header already names the list. */
  title?: ReactNode;
  headingId?: string;
}

function deadlineText(event: ClubEvent, status: ListingStatus, now: number | null): string {
  if (status === "closed") return "Ended";
  const cutoff = cutoffOf(event);
  if (!cutoff) return "Date TBA";
  if (status !== "open" || now === null) return formatBoardDate(cutoff);
  const p = countdownParts(cutoff, now);
  return `${p.days}d ${pad2(p.hours)}h ${pad2(p.minutes)}m`;
}

interface ListingFiltersProps {
  value: Filter;
  onChange: (filter: Filter) => void;
}

function ListingFilters({ value, onChange }: ListingFiltersProps) {
  return (
    <div className="filters" role="group" aria-label="Filter listings">
      {FILTERS.map((f) => (
        <button key={f.id} type="button" className={`chip${value === f.id ? " is-on" : ""}`} aria-pressed={value === f.id} onClick={() => onChange(f.id)}>
          {f.label}
        </button>
      ))}
    </div>
  );
}

/** Every listing as a row on the exchange, with live deadlines and a status filter. */
export function ListingTable({ events, label, title, headingId }: ListingTableProps) {
  const now = useNow();
  const [filter, setFilter] = useState<Filter>("all");
  const rows = sortListings(events, now).map((event) => ({ event, status: listingStatus(event, now) }));
  const visible = rows.filter((r) => filter === "all" || r.status === filter);

  return (
    <>
      <div className="sec__head">
        <p className="label">{label}</p>
        {title ? (
          <h2 id={headingId} className="h2">
            {title}
          </h2>
        ) : (
          <span />
        )}
        <ListingFilters value={filter} onChange={setFilter} />
      </div>

      <p className="sr" role="status">{`${visible.length} ${visible.length === 1 ? "listing" : "listings"} shown`}</p>
      <div className="table" aria-label="Competition listings">
        <div className="tr th" aria-hidden="true">
          {["Symbol", "Listing", "Date", "Status", "Deadline"].map((h) => (
            <span key={h}>
              {h}
            </span>
          ))}
          <span>
            <span className="sr">Action</span>
          </span>
        </div>
        {visible.map(({ event, status }, i) => (
          <Link
            key={`${filter}-${event.id}`}
            className={`tr${filter === "all" ? "" : " is-in"}`}
            style={{ animationDelay: `${i * 40}ms` }}
            href={`/events/${event.slug}`}
          >
            <span className="sym">{tickerOf(event.title)}</span>
            <span className="nm">
              <b>
                {event.title}
                {event.sample && <span className="tag">Sample</span>}
              </b>
              <small>{KIND_LABEL[event.kind]} · FBS</small>
            </span>
            <span className="mono"><span className="sr">Date: </span>{formatBoardDate(event.startsAt ?? event.deadline)}</span>
            <span>
              <span className="sr">Status: </span>
              <i className={`pill pill--${status}`}>{STATUS_LABEL[status]}</i>
            </span>
            <span className={`mono listing-deadline${status === "closed" ? " dim" : ""}`} suppressHydrationWarning>
              <span className="sr">Deadline: </span>{deadlineText(event, status, now)}
            </span>
            <span className="go">
              Details →
            </span>
          </Link>
        ))}
        {visible.length === 0 && <p className="book__empty mono">Nothing listed here right now.</p>}
      </div>
    </>
  );
}
