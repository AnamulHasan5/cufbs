import Link from "next/link";
import { Suspense } from "react";
import { FbsMark } from "@/components/brand/FbsMark";
import { MarketClock } from "@/components/live/MarketClock";
import { AccountLink, SignInLink } from "./AccountLink";
import { MobileMenu } from "./MobileMenu";
import { NavLinks } from "./NavLinks";

export function SiteNav() {
  return (
    <header className="nav">
      <Link className="brand" href="/" aria-label="FBA Business Society, home">
        <FbsMark className="brand__mark" title="" />
        <span className="brand__name">
          Business Society<small>FBA · University of Chittagong</small>
        </span>
      </Link>
      <NavLinks />
      <div className="nav__right">
        <MarketClock />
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
