import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { BizsphereResults } from "@/components/page/BizsphereResults";
import { EventStatus } from "@/components/page/EventStatus";
import { PageHead } from "@/components/page/PageHead";
import { getEvent, getEvents } from "@/lib/data/repo";
import { KIND_LABEL, tickerOf } from "@/lib/market";
import { FBS_POSTS, INCEPTION_2026 } from "@/lib/site";
import { formatClock, formatDate } from "@/lib/time";

export async function generateStaticParams(): Promise<{ slug: string }[]> {
  const events = await getEvents();
  // Cache Components requires at least one param, even before editors publish an event.
  return events.length ? events.map(({ slug }) => ({ slug })) : [{ slug: "__empty__" }];
}

export async function generateMetadata({ params }: PageProps<"/events/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const event = await getEvent(slug);
  if (!event) return { title: "Event not found" };
  return { title: event.title, description: event.summary };
}

export default async function EventPage({ params }: PageProps<"/events/[slug]">) {
  const { slug } = await params;
  const event = await getEvent(slug);
  if (!event) notFound();

  const facts = [
    { label: "Type", value: KIND_LABEL[event.kind] },
    { label: "Date", value: event.startsAt ? `${formatDate(event.startsAt)}, ${formatClock(event.startsAt)}` : event.concluded ? null : "To be announced" },
    { label: "Register by", value: event.deadline ? `${formatDate(event.deadline)}, ${formatClock(event.deadline)}` : null },
    { label: "Venue", value: event.venue },
    { label: "Team size", value: event.teamSize },
  ].filter((f): f is { label: string; value: string } => Boolean(f.value));

  return (
    <>
      <PageHead
        before={<Link className="crumb" href="/events">← All events</Link>}
        label={`${tickerOf(event.title)} / ${KIND_LABEL[event.kind]}${event.sample ? " / Sample" : ""}`}
        title={event.title}
        lead={event.summary}
      />
      {event.coverImage && (
        <div className="cover">
          <Image src={event.coverImage} alt="" fill loading="eager" sizes="(min-width: 1100px) 960px, 91vw" />
        </div>
      )}
      <section className="body" aria-label="Event details">
        <div className="split">
          <div className="prose">
            {event.body.split(/\n{2,}/).map((para) => (
              <p key={para.slice(0, 40)}>{para}</p>
            ))}
            {event.sample && <p className="mono dim">This is sample content. The panel will replace it with the real event.</p>}
            {event.slug === INCEPTION_2026.slug && (
              <ul aria-label="Official FBS Facebook posts">
                <li><a href={FBS_POSTS.inceptionDeadline}>Registration extension</a></li>
                <li><a href={FBS_POSTS.inceptionInterviews}>Interview invitations</a></li>
                <li><a href={FBS_POSTS.inceptionRecap}>Inception 1.0 recap</a></li>
              </ul>
            )}
          </div>
          <aside aria-label="Key facts">
            <EventStatus event={event} />
            <dl className="facts">
              {facts.map((f) => (
                <div key={f.label}>
                  <dt>{f.label}</dt>
                  <dd>{f.value}</dd>
                </div>
              ))}
            </dl>
          </aside>
        </div>
      </section>
      {event.slug === "bizsphere-grand-finale" && <BizsphereResults />}
    </>
  );
}
