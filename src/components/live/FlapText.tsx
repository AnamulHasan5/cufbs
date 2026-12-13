"use client";

import { useEffect, useRef, useState } from "react";

const GLYPHS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
const FRAME_MS = 45;

interface FlapTextProps {
  text: string;
  delayMs: number;
  className?: string;
}

function scramble(text: string, frame: number): string {
  return [...text]
    .map((ch, i) => (ch === " " || ch === "," || frame > 6 + i ? ch : GLYPHS[(frame * 7 + i * 13) % GLYPHS.length]))
    .join("");
}

/** Text that flips through letters like a departures board the first time it is seen. */
export function FlapText({ text, delayMs, className }: FlapTextProps) {
  const ref = useRef<HTMLSpanElement>(null);
  const [shown, setShown] = useState(text);

  useEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let timeout: ReturnType<typeof setTimeout> | undefined;
    let interval: ReturnType<typeof setInterval> | undefined;
    const total = 14 + text.length;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return;
        io.disconnect();
        timeout = setTimeout(() => {
          let frame = 0;
          interval = setInterval(() => {
            frame += 1;
            setShown(frame >= total ? text : scramble(text, frame));
            if (frame >= total) clearInterval(interval);
          }, FRAME_MS);
        }, delayMs);
      },
      { threshold: 0.25 },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      clearTimeout(timeout);
      clearInterval(interval);
    };
  }, [text, delayMs]);

  return (
    <span ref={ref} className={className}>
      <span className="sr">{text}</span>
      <span aria-hidden="true">{shown}</span>
    </span>
  );
}
