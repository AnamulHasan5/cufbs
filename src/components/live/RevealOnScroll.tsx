"use client";

import { useEffect } from "react";

const TARGETS = "[data-reveal], .zone-head, .guide-row, .strip__item";

/**
 * Fades blocks in as they scroll up. Only blocks below the first screen are
 * hidden, so nothing visible on load ever blinks, and without JS nothing hides.
 */
export function RevealOnScroll() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const io = new IntersectionObserver(
      (entries) =>
        entries.forEach((e) => {
          if (!e.isIntersecting) return;
          io.unobserve(e.target);
          e.target.classList.add("is-in");
        }),
      { threshold: 0.2 },
    );
    const below = [...document.querySelectorAll<HTMLElement>(TARGETS)].filter(
      (el) => el.getBoundingClientRect().top > window.innerHeight,
    );
    below.forEach((el, i) => {
      el.setAttribute("data-reveal", "");
      if (el.classList.contains("report")) el.style.transitionDelay = `${(i % 3) * 90}ms`;
      io.observe(el);
    });
    return () => io.disconnect();
  }, []);
  return null;
}
