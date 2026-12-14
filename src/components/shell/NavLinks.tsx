"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { NAV } from "@/lib/site";

/** Desktop navigation with a persistent underline on the section you are in. */
export function NavLinks() {
  const pathname = usePathname();
  return (
    <nav className="nav__links" aria-label="Main">
      {NAV.map((l) => {
        const current = pathname === l.href || pathname.startsWith(`${l.href}/`);
        return (
          <Link key={l.href} href={l.href} aria-current={current ? "page" : undefined}>
            {l.label}
          </Link>
        );
      })}
    </nav>
  );
}
