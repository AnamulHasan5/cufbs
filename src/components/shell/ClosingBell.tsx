import Link from "next/link";
import { NAV, SITE } from "@/lib/site";

/** The red footer: how to join, and the club's contact line. */
export function ClosingBell() {
  return (
    <footer className="bell" id="join">
      <p className="label label--ink">06 — Closing bell</p>
      <h2 className="bell__word" aria-label="Closing bell">
        <span aria-hidden="true">CLOSING</span>
        <span aria-hidden="true">BELL</span>
      </h2>
      <div className="bell__row">
        <p className="bell__lead">
          Membership opens each semester. Follow the FBS page so the next listing doesn&rsquo;t close without you.
        </p>
        <div className="cta">
          <Link className="btn btn--ink btn--lg" href="/join">
            How to join <span aria-hidden="true">→</span>
          </Link>
          <a className="btn btn--ink btn--lg" href={SITE.facebook} rel="noopener">
            Follow on Facebook
          </a>
        </div>
      </div>
      <nav className="bell__nav mono" aria-label="Footer">
        {NAV.map((item) => (
          <Link key={item.href} href={item.href}>
            {item.label}
          </Link>
        ))}
        <Link href="/contact">Contact</Link>
      </nav>
      <div className="bell__foot mono">
        <span>© 2026 {SITE.name}</span>
        <span>
          {SITE.faculty}, {SITE.university}
        </span>
        <a href={`mailto:${SITE.email}`}>{SITE.email}</a>
      </div>
    </footer>
  );
}
