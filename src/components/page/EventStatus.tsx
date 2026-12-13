"use client";

import { Countdown } from "@/components/live/Countdown";
import { listingStatus, STATUS_LABEL } from "@/lib/market";
import { SITE } from "@/lib/site";
import { cutoffOf } from "@/lib/time";
import type { ClubEvent } from "@/lib/types";
import { useNow } from "@/lib/useNow";

interface EventStatusProps {
  event: ClubEvent;
}

/** Live status, countdown and the one action that fits it. */
export function EventStatus({ event }: EventStatusProps) {
  const now = useNow();
  const status = listingStatus(event, now);
  const cutoff = cutoffOf(event);

  return (
    <div style={{ marginBottom: 24 }}>
      <p style={{ margin: "0 0 14px" }}>
        <span className={`pill pill--${status}`}>{STATUS_LABEL[status]}</span>
      </p>
      {status === "open" && cutoff && (
        <>
          <p className="mono dim" style={{ margin: 0 }}>
            {event.deadline ? "Registration closes in" : "Starts in"}
          </p>
          <Countdown target={cutoff} />
        </>
      )}
      {status === "open" && event.registerUrl ? (
        <a className="btn btn--red btn--block" href={event.registerUrl} rel="noopener">
          Register now <span aria-hidden="true">→</span>
        </a>
      ) : (
        <a className="btn btn--line btn--block" href={SITE.facebook} rel="noopener">
          Get updates on Facebook
        </a>
      )}
    </div>
  );
}
