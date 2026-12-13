import Image from "next/image";
import Link from "next/link";

export function Hero() {
  return (
    <section className="home-hero" id="top" aria-labelledby="home-title" data-enter data-type="service">
      <div className="wrap home-wrap home-hero__grid">
        <div className="hero-text home-hero__copy">
          <p className="home-kicker">University of Chittagong <span aria-hidden="true">/</span> Bangladesh</p>
          <h1 id="home-title">FBA Business Society</h1>
          <p className="hero__lead home-hero__lead">The business club for FBA students. Build a team, tackle a case, and pitch your ideas.</p>
          <div className="home-actions">
            <Link className="home-action home-action--primary" href="#listings">Browse events <span aria-hidden="true">↗</span></Link>
            <Link className="home-action" href="/join">Join FBS <span aria-hidden="true">↗</span></Link>
          </div>
        </div>
        <div className="hero__media home-hero__photo">
          <Image
            src="/photos/bizsphere-bizsphere-presenter.webp"
            alt="A finalist presenting at the Bizsphere Grand Finale"
            fill
            preload
            sizes="(max-width: 820px) 94vw, (max-width: 1450px) 45vw, 648px"
          />
        </div>
      </div>
    </section>
  );
}
