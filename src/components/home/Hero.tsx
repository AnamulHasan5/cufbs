import Image from "next/image";
import Link from "next/link";
import type { ClubEvent, RecruitmentStatus } from "@/lib/types";
import { isSupabaseConfigured } from "@/lib/supabase/env";

const RECRUITMENT_LABEL: Record<RecruitmentStatus, { text: string; live: boolean }> = {
  upcoming: { text: "Opening soon", live: false },
  open: { text: "Open now", live: true },
  interviews: { text: "Interviews", live: true },
  closed: { text: "Closed", live: false },
};

interface HeroProps {
  events: readonly ClubEvent[];
  recruitment: RecruitmentStatus;
}

/** The cover: masthead, the club's name at full size, and the state of the board. */
export function Hero({ events, recruitment }: HeroProps) {
  const recruitmentState = RECRUITMENT_LABEL[recruitment];
  const bizsphere = events.find((event) => event.slug === "bizsphere-grand-finale");

  return (
    <section className="home-hero" id="top" aria-labelledby="home-title">
      <div className="home-wrap">
        <p className="hero-meta">
          <span className="hero-meta__issue">FBS <i>/</i> Issue 01 · 2026</span>
          <span className="hero-meta__place">Faculty of Business Administration · University of Chittagong</span>
        </p>

        <div className="hero-grid">
          <div className="hero-copy">
            <h1 id="home-title">
              FBA Business Society<span className="h1-dot" aria-hidden="true">.</span>
            </h1>
            <p className="hero-lead">
              The business club for FBA students. Build a team, tackle a case, and pitch your ideas.
            </p>
            <div className="home-actions">
              <Link className="btn btn--red btn--lg" href="#listings">
                Browse events <span aria-hidden="true">↗</span>
              </Link>
              <Link className="btn btn--line btn--lg" href="/join">
                Join FBS <span aria-hidden="true">↗</span>
              </Link>
            </div>
          </div>

          <figure className="hero-media">
            <div className="hero-media__frame">
              <Image
                src="/photos/bizsphere-bizsphere-presenter.webp"
                alt="A finalist presenting at the Bizsphere Grand Finale"
                fill
                preload
                sizes="(max-width: 980px) 94vw, 40vw"
              />
            </div>
            <figcaption>
              <span><b>Cover</b> — finalist on stage, Bizsphere Grand Finale</span>
              <span>Chattogram · 2026</span>
            </figcaption>
          </figure>
        </div>

        <div className="hero-status">
          <dl>
            <div>
              <dt>Recruitment 2026</dt>
              <dd className={recruitmentState.live ? "is-live" : undefined}>{recruitmentState.text}</dd>
            </div>
            <div>
              <dt>Bizsphere 1.0</dt>
              <dd>{bizsphere?.concluded ? "Concluded" : "Listed"}</dd>
            </div>
            <div>
              <dt>Teammate board</dt>
              <dd>{isSupabaseConfigured() ? "Members only" : "Not open yet"}</dd>
            </div>
          </dl>
          <Link className="hero-status__link" href="/events">
            All listings <span aria-hidden="true">→</span>
          </Link>
        </div>
      </div>
    </section>
  );
}
