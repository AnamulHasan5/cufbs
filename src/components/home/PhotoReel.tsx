import Image from "next/image";
import Link from "next/link";
import type { GalleryPhoto } from "@/lib/types";

interface PhotoReelProps {
  photos: readonly GalleryPhoto[];
}

function Frame({ photo, index }: { photo: GalleryPhoto; index: number }) {
  return (
    <figure>
      <Image src={photo.thumb} alt={photo.alt} width={420} height={525} sizes="(max-width: 720px) 260px, 26vw" />
      <figcaption className="mono">
        {String(index + 1).padStart(2, "0")} · {photo.event}
      </figcaption>
    </figure>
  );
}

/** A slow, endless strip of event photographs. The second pass is hidden from screen readers. */
export function PhotoReel({ photos }: PhotoReelProps) {
  const frames = photos.slice(0, 8);
  return (
    <section className="sec sec--tape" id="tape" aria-labelledby="tape-h">
      <div className="sec__head">
        <p className="label">03 — Trade tape</p>
        <h2 id="tape-h" className="h2">
          Bizsphere Grand Finale,
          <br />
          frame by frame.
        </h2>
        <Link className="more" href="/gallery">
          Open the gallery →
        </Link>
      </div>
      <div className="reel">
        {frames.map((p, i) => (
          <Frame key={p.src} photo={p} index={i} />
        ))}
        <div aria-hidden="true" style={{ display: "contents" }}>
          {frames.map((p, i) => (
            <Frame key={`copy-${p.src}`} photo={{ ...p, alt: "" }} index={i} />
          ))}
        </div>
      </div>
    </section>
  );
}
