import Link from "next/link";
import { Suspense } from "react";
import { FbsMark } from "@/components/brand/FbsMark";
import { NAV } from "@/lib/site";
import { AccountLink, SignInLink } from "./AccountLink";
import { MobileMenu } from "./MobileMenu";

export function SiteNav() {
  return (
    <header className="nav">
      <Link className="brand" href="/" aria-label="FBA Business Society, home">
        <FbsMark className="brand__mark" title="" />
        <span className="brand__name">
          Business Society<small>FBA · University of Chittagong</small>
        </span>
      </Link>
      <nav className="nav__links" aria-label="Main">
        {NAV.map((l) => (
          <Link key={l.href} href={l.href}>
            {l.label}
          </Link>
        ))}
      </nav>
      <div className="nav__right">
        <Suspense fallback={<SignInLink />}>
          <AccountLink />
        </Suspense>
        <Link className="btn btn--red" href="/join">
          Join FBS
        </Link>
        <MobileMenu />
      </div>
    </header>
  );
}
