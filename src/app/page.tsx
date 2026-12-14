import Image from "next/image";
import Link from "next/link";
import type { Metadata } from "next";
import { Hero } from "@/components/home/Hero";
import { ListingTable } from "@/components/home/ListingTable";
import { NextListing } from "@/components/home/NextListing";
import { PhotoStrip } from "@/components/home/PhotoStrip";
import { getEvents, getSettings } from "@/lib/data/repo";
import { RESOURCES } from "@/lib/data/resources";
import { SEED_GALLERY } from "@/lib/data/seed";
import { SITE } from "@/lib/site";
import "../styles/home-editorial.css";

export const metadata: Metadata = { other: { "page-type": "service", "site-kind": "other" } };

const CAMPUS_LINKS = [
  { href: "/panel", label: "Meet the executive panel", detail: "The students who run FBS" },
  { href: "/teammates", label: "Find a teammate", detail: "Browse requests from competition teams" },
] as const;

const SPOTLIGHT = [
  { rank: "01", team: "Team Turtle Mafias", placing: "Champion", prize: "BDT 10,000" },
  { rank: "02", team: "Team AlphaStrat", placing: "First runner-up", prize: "BDT 7,000" },
  { rank: "03", team: "Team CULT", placing: "Second runner-up", prize: "BDT 5,000" },
] as const;

const STRIP = ["champion-trophy", "audience-celebration", "team-q-and-a", "judges-desk", "plaque-presentation", "audience-wide"] as const;

export default async function HomePage() {
  const [events, settings] = await Promise.all([getEvents(), getSettings()]);
  const listings = events.filter((event) => event.kind !== "recruitment");
  const photos = STRIP.map((name) => SEED_GALLERY.find((p) => p.src.includes(name))).filter(
    (p): p is NonNullable<typeof p> => Boolean(p),
  );

  return (
    <>
      <Hero events={events} recruitment={settings.recruitment.status} />

      <section className="home-zone home-board" id="listings" aria-labelledby="listings-h">
        <div className="home-wrap board-grid">
          <div>
            <ListingTable events={listings} label="01 / The board" title="What's on the floor" headingId="listings-h" />
            <div className="board-foot">
              <p>All times Asia/Dhaka · UTC+6</p>
              <Link className="btn btn--line" href="/events">
                See all events <span aria-hidden="true">↗</span>
              </Link>
            </div>
          </div>
          <aside className="board-rail">
            <NextListing events={listings} />
            <div className="board-rail__note">
              <p className="mono">Season notes</p>
              <p>
                Recruitment 2026 closed after a one-day extension. The panel posts the next intake on the FBS page first.
              </p>
              <a className="btn btn--line" href={SITE.facebook} rel="noopener">
                Follow on Facebook
              </a>
            </div>
          </aside>
        </div>
      </section>

      <section className="home-zone home-spot" aria-labelledby="spot-h">
        <div className="home-wrap">
          <header className="zone-head">
            <p className="zone-kicker">02 <i>/</i> Spotlight</p>
            <h2 id="spot-h">Bizsphere 1.0</h2>
            <p className="zone-note">The club&rsquo;s flagship case competition, closed out in front of a full house.</p>
          </header>
          <div className="spot-grid">
            <div className="spot-copy">
              <p className="spot-lead">
                Six finalist teams pitched market positioning, a big idea and a 360-degree strategy to the judges.
                Team Turtle Mafias took first place.
              </p>
              <ol className="spot-results">
                {SPOTLIGHT.map((row) => (
                  <li key={row.team}>
                    <span className="spot-rank">{row.rank}</span>
                    <b>{row.team}</b>
                    <span className="spot-prize">{row.placing} · {row.prize}</span>
                  </li>
                ))}
              </ol>
              <div className="home-actions">
                <Link className="btn btn--red" href="/leaderboard">
                  See the results <span aria-hidden="true">↗</span>
                </Link>
                <Link className="btn btn--line" href="/gallery">
                  View the gallery <span aria-hidden="true">↗</span>
                </Link>
              </div>
            </div>
            <figure className="spot-media">
              <Image
                src="/photos/bizsphere-finalist-team.webp"
                alt="Bizsphere finalists seated before their presentations"
                fill
                sizes="(max-width: 980px) 94vw, 46vw"
              />
              <figcaption>Grand finale · FBS desk</figcaption>
            </figure>
          </div>
        </div>
      </section>

      <section className="home-zone home-guides" aria-labelledby="guides-h">
        <div className="home-wrap">
          <header className="zone-head">
            <p className="zone-kicker">03 <i>/</i> Preparation</p>
            <h2 id="guides-h">Prep guides</h2>
            <p className="zone-note">Short briefings written for FBA students, from the first CV to the final pitch.</p>
          </header>
          <div className="guide-list">
            {RESOURCES.map((guide, index) => (
              <Link className="guide-row" href={`/resources/${guide.slug}`} key={guide.slug}>
                <span className="guide-row__num">{String(index + 1).padStart(2, "0")}</span>
                <span>
                  <h3>{guide.title}</h3>
                  <span className="guide-row__meta">{guide.readMinutes} min read · {guide.rating}</span>
                </span>
                <p>{guide.summary}</p>
                <span className="guide-row__go" aria-hidden="true">↗</span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="home-zone home-people" aria-labelledby="campus-h">
        <div className="home-wrap">
          <header className="zone-head">
            <p className="zone-kicker">04 <i>/</i> On campus</p>
            <h2 id="campus-h">The people behind FBS</h2>
          </header>
          <div className="people-grid">
            <div>
              <div className="people-links">
                {CAMPUS_LINKS.map(({ href, label, detail }) => (
                  <Link href={href} key={href}>
                    <span>
                      <strong>{label}</strong>
                      <small>{detail}</small>
                    </span>
                    <span aria-hidden="true">↗</span>
                  </Link>
                ))}
              </div>
              <div className="home-actions" style={{ marginTop: 26 }}>
                <Link className="btn btn--red" href="/join">
                  How to join <span aria-hidden="true">↗</span>
                </Link>
              </div>
            </div>
            <figure className="people-media">
              <Image
                src="/photos/bizsphere-audience-wide.webp"
                alt="Students in the audience at the Bizsphere Grand Finale"
                fill
                sizes="(max-width: 980px) 94vw, 48vw"
              />
              <figcaption>Grand finale · gallery seating</figcaption>
            </figure>
          </div>
        </div>
      </section>

      <PhotoStrip photos={photos} />
    </>
  );
}
