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

/** Live Dhaka time. The club's "market" is open 09:00–21:00. */
export function MarketClock() {
  const now = useNow();
  const time = now === null ? "--:--:--" : fmt.format(now);
  const hour = Number(time.slice(0, 2));
  const open = now !== null && hour >= 9 && hour < 21;
  return (
    <span className="clock">
      <span className="dot" aria-hidden="true" />
      <span>{open ? "Market open" : "After hours"}</span> <b suppressHydrationWarning>{time}</b> DHK
    </span>
  );
}
