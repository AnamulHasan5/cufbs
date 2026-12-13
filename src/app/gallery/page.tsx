import type { Metadata } from "next";
import Image from "next/image";
import { PageHead } from "@/components/page/PageHead";
import { BIZSPHERE_GALLERY_LEAD, SEED_GALLERY } from "@/lib/data/seed";

export const metadata: Metadata = {
  title: "Gallery",
  description: "Photographs from FBS events, starting with the Bizsphere Grand Finale.",
};

export default function GalleryPage() {
  return (
    <>
      <PageHead
        label="Trade tape / photographs"
        title="From the floor."
        lead="Bizsphere Grand Finale, University of Chittagong. Tap a frame to open it full size."
      />
      <section className="body" aria-label="Photographs">
        <figure className="gallery-feature">
          <a href={BIZSPHERE_GALLERY_LEAD.src} target="_blank" rel="noopener">
            <Image src={BIZSPHERE_GALLERY_LEAD.src} alt={BIZSPHERE_GALLERY_LEAD.alt} width={1800} height={1200} sizes="(min-width: 1060px) 960px, 91vw" loading="eager" />
          </a>
          <figcaption>{BIZSPHERE_GALLERY_LEAD.alt}.</figcaption>
        </figure>
        <div className="grid-photos">
          {SEED_GALLERY.map((p) => (
            <a key={p.src} href={p.src} className={p.wide ? "wide" : undefined} target="_blank" rel="noopener">
              <Image src={p.thumb} alt={p.alt} fill sizes={p.wide ? "(max-width: 1100px) 100vw, 50vw" : "(max-width: 1100px) 50vw, 25vw"} />
            </a>
          ))}
        </div>
      </section>
    </>
  );
}
