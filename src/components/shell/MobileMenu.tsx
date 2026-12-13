"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { NAV } from "@/lib/site";

/** Full-width menu for phones and tablets. Closes on navigation and on Escape. */
export function MobileMenu() {
  const ref = useRef<HTMLDetailsElement>(null);
  const pathname = usePathname();

  useEffect(() => {
    ref.current?.removeAttribute("open");
  }, [pathname]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && ref.current?.open) {
        ref.current.removeAttribute("open");
        ref.current.querySelector("summary")?.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, []);

  return (
    <details ref={ref} className="menu" onBlur={(event) => {
      if (!event.currentTarget.contains(event.relatedTarget)) event.currentTarget.removeAttribute("open");
    }}>
      <summary className="menu__btn" aria-label="Menu">
        <span aria-hidden="true" />
      </summary>
      <nav className="menu__panel" aria-label="Mobile" onClick={(event) => {
        if ((event.target as HTMLElement).closest("a")) {
          ref.current?.removeAttribute("open");
          ref.current?.querySelector("summary")?.focus();
        }
      }}>
        {NAV.map((l) => (
          <Link key={l.href} href={l.href}>
            {l.label}
          </Link>
        ))}
        <Link href="/join">Join FBS</Link>
        <Link href="/contact">Contact</Link>
        <Link href="/profile">My profile</Link>
      </nav>
    </details>
  );
}
