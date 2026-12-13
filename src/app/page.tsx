import Image from "next/image";
import Link from "next/link";
import Script from "next/script";
import type { Metadata } from "next";
import { Hero } from "@/components/home/Hero";
import { ListingTable } from "@/components/home/ListingTable";
import { NextListing } from "@/components/home/NextListing";
import { getEvents } from "@/lib/data/repo";
import { RESOURCES } from "@/lib/data/resources";
import "../styles/home-editorial.css";

export const metadata: Metadata = { other: { "page-type": "service", "site-kind": "other" } };

const CAMPUS_LINKS = [
  { href: "/panel", label: "Meet the executive panel", detail: "The students who run FBS" },
  { href: "/teammates", label: "Find a teammate", detail: "Browse requests from competition teams" },
] as const;

export default async function HomePage() {
  const events = await getEvents();
  const listings = events.filter((event) => event.kind !== "recruitment");

  return (
    <>
      <Hero />
      <section className="home-zone home-listings" id="listings" aria-labelledby="listings-h">
        <div className="wrap home-wrap">
          <ListingTable events={listings} label="01 / Competitions" title="The events board" headingId="listings-h" />
          <div className="home-listings__foot">
            <NextListing events={listings} />
            <Link className="home-action" href="/events">See all events <span aria-hidden="true">↗</span></Link>
          </div>
        </div>
      </section>
      <section className="home-zone home-feature" aria-labelledby="feature-h">
        <div className="wrap home-wrap home-feature__grid">
          <div>
            <p className="home-kicker">02 / Competition spotlight</p>
            <h2 id="feature-h">Bizsphere 1.0</h2>
            <p className="home-intro">Six finalist teams pitched their strategies to the judges. Team Turtle Mafias took first place.</p>
            <div className="home-actions">
              <Link className="home-action home-action--primary" href="/leaderboard">See the results <span aria-hidden="true">↗</span></Link>
              <Link className="home-action" href="/gallery">View the gallery <span aria-hidden="true">↗</span></Link>
            </div>
          </div>
          <div className="home-feature__photo" data-moment="picture-develops">
            <Image src="/photos/bizsphere-finalist-team.webp" alt="Bizsphere finalists seated before their presentations" fill sizes="(max-width: 820px) 100vw, (max-width: 1400px) 56vw, 740px" />
          </div>
        </div>
      </section>
      <section className="home-zone home-guides" aria-labelledby="guides-h">
        <div className="wrap home-wrap">
          <p className="home-kicker">03 / Preparation</p>
          <h2 id="guides-h">Competition prep guides</h2>
          <div className="home-guides__list">
            {RESOURCES.map((guide, index) => (
              <Link className="home-guide" href={`/resources/${guide.slug}`} key={guide.slug}>
                <span className="home-guide__index">0{index + 1} <span> / </span> {guide.readMinutes} min</span>
                <h3>{guide.title}</h3>
                <p>{guide.summary}</p>
                <span className="home-guide__link">Read guide <span aria-hidden="true">↗</span></span>
              </Link>
            ))}
          </div>
        </div>
      </section>
      <section className="home-zone home-campus" aria-labelledby="campus-h">
        <div className="wrap home-wrap home-feature__grid">
          <div>
            <p className="home-kicker">04 / FBS on campus</p>
            <h2 id="campus-h">The people behind FBS</h2>
            <div className="home-campus__links">
              {CAMPUS_LINKS.map(({ href, label, detail }) => (
                <Link href={href} key={href} className="home-campus__link">
                  <span><strong>{label}</strong><small>{detail}</small></span>
                  <span aria-hidden="true">↗</span>
                </Link>
              ))}
            </div>
            <div className="home-actions">
              <Link className="home-action home-action--primary" href="/join">Check recruitment <span aria-hidden="true">↗</span></Link>
            </div>
          </div>
          <div className="home-campus__photo">
            <Image src="/photos/bizsphere-audience-wide.webp" alt="Students in the audience at the Bizsphere Grand Finale" fill sizes="(max-width: 820px) 100vw, (max-width: 1400px) 56vw, 740px" />
          </div>
        </div>
      </section>
      <Script type="module" src="/home-motion/moments.js" strategy="afterInteractive" />
    </>
  );
}
