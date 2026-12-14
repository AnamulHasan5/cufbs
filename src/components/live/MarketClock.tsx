"use client";

import { SITE } from "@/lib/site";
import { useNow } from "@/lib/useNow";

const fmt = new Intl.DateTimeFormat("en-GB", {
  timeZone: SITE.timeZone,
  hour: "2-digit",
  minute: "2-digit",
  second: "2-digit",
  hour12: false,
});

/** Live club time in Dhaka, so countdowns and dates have a visible anchor. */
export function MarketClock() {
  const now = useNow();
  const time = now === null ? "--:--:--" : fmt.format(now);
  return (
    <span className="clock" title="Club time, Asia/Dhaka">
      <span className="dot" aria-hidden="true" />
      <b suppressHydrationWarning>{time}</b>
      <span>Dhaka</span>
    </span>
  );
}
