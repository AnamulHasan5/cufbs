import type { Metadata } from "next";
import { ListingTable } from "@/components/home/ListingTable";
import { EditorialFeed } from "@/components/page/EditorialFeed";
import { PageHead } from "@/components/page/PageHead";
import { getEvents } from "@/lib/data/repo";
import { sortListings } from "@/lib/market";

export const metadata: Metadata = {
  title: "Events and competitions",
  description: "Every FBS event, workshop and competition, with live registration deadlines.",
};

export default async function EventsPage({ searchParams }: PageProps<"/events">) {
  const events = sortListings(await getEvents());
  return (
    <>
      <PageHead
        label="Listings / all events"
        title="Every event on the floor."
        lead="Competitions, workshops and sessions run by FBA Business Society. Open listings count down to their registration deadline."
      />
      <section className="sec" aria-label="Event listings">
        <ListingTable events={events} label={`${events.length} listings`} />
      </section>
      <EditorialFeed kind="events" searchParams={searchParams} />
    </>
  );
}
