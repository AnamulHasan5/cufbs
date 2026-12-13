import type { Metadata } from "next";
import { PageHead } from "@/components/page/PageHead";
import { SITE } from "@/lib/site";

export const metadata: Metadata = {
  title: "Contact",
  description: "Email, phone and Facebook for FBA Business Society, University of Chittagong.",
};

const CHANNELS = [
  { label: "Email", value: SITE.email, href: `mailto:${SITE.email}` },
  { label: "Phone", value: SITE.phone, href: SITE.phoneHref },
  { label: "Facebook", value: "facebook.com/fbs.cu", href: SITE.facebook },
] as const;

export default function ContactPage() {
  return (
    <>
      <PageHead
        label="Contact / FBS desk"
        title="Talk to the panel."
        lead={`Sponsorships, partnerships, competition questions or press: reach the club directly. We are based at the ${SITE.faculty}, ${SITE.university}.`}
      />
      <section className="body" aria-label="Ways to reach us">
        <div className="channels">
          {CHANNELS.map((c) => (
            <a key={c.label} className="channel" href={c.href} rel={c.label === "Facebook" ? "noopener" : undefined}>
              <span className="label" style={{ margin: 0 }}>{c.label}</span>
              <b>{c.value}</b>
            </a>
          ))}
        </div>
      </section>
    </>
  );
}
