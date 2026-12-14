import Image from "next/image";
import Link from "next/link";
import type { GalleryPhoto } from "@/lib/types";

interface PhotoStripProps {
  photos: readonly GalleryPhoto[];
}

/** A film-strip of real event photographs, scroll-snapped on touch. */
export function PhotoStrip({ photos }: PhotoStripProps) {
  if (photos.length === 0) return null;
  return (
    <section className="home-zone home-strip" aria-labelledby="strip-h">
      <div className="home-wrap">
        <header className="zone-head strip-head">
          <div>
            <p className="zone-kicker">05 <i>/</i> From the floor</p>
            <h2 id="strip-h">Bizsphere, frame by frame</h2>
          </div>
          <Link className="btn btn--line" href="/gallery">
            Open the gallery <span aria-hidden="true">↗</span>
          </Link>
        </header>
      </div>
      <div className="strip" tabIndex={0} aria-label="Photographs from the Bizsphere Grand Finale">
        {photos.map((photo, index) => (
          <Link className="strip__item" href="/gallery" key={photo.src}>
            <span className="strip__frame">
              <Image src={photo.src} alt={photo.alt} fill sizes="(max-width: 720px) 64vw, 24vw" />
            </span>
            <span className="strip__cap">
              <span>{String(index + 1).padStart(2, "0")} · {photo.event}</span>
              <b aria-hidden="true">View</b>
            </span>
          </Link>
        ))}
      </div>
    </section>
  );
}
