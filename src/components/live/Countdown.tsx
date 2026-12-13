"use client";

import { countdownParts, pad2 } from "@/lib/time";
import { useNow } from "@/lib/useNow";

interface CountdownProps {
  target: string;
}

const UNITS = [
  ["days", "days"],
  ["hours", "hrs"],
  ["minutes", "min"],
  ["seconds", "sec"],
] as const;

/** Four-box countdown to an ISO time. Shows dashes until the browser clock is known. */
export function Countdown({ target }: CountdownProps) {
  const now = useNow();
  const parts = now === null ? null : countdownParts(target, now);
  return (
    <div className="count" role="timer" aria-live="off">
      {UNITS.map(([key, label]) => (
        <div key={key}>
          <b>{parts ? pad2(parts[key]) : "--"}</b>
          <span>{label}</span>
        </div>
      ))}
    </div>
  );
}
