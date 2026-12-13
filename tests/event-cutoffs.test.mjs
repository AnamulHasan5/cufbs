import assert from "node:assert/strict";
import { test } from "node:test";
import { createJiti } from "jiti";

const jiti = createJiti(import.meta.url);
const { listingStatus, nextListing, recruitmentIsOpen, sortListings } = jiti("../src/lib/market.ts");
const { eventRow, settingsRow } = jiti("../src/lib/data/rows.ts");
const deadline = "2027-01-25T23:59:00+06:00";
const cutoff = Date.parse(deadline);
const listing = { title: "Listing", deadline, startsAt: null, concluded: false };

test("a dated listing opens only with a known clock, and closes at the exact cutoff", () => {
  assert.equal(listingStatus(listing, null), "soon");
  assert.equal(listingStatus(listing, cutoff - 1), "open");
  assert.equal(listingStatus(listing, cutoff), "closed");
  assert.equal(listingStatus(listing, cutoff + 1), "closed");
  assert.equal(listingStatus({ ...listing, concluded: true }, null), "closed");
  assert.equal(listingStatus({ ...listing, deadline: "not a date" }, cutoff), "soon");
  assert.equal(nextListing([listing], null), null);
});

test("live order stays open first, then undated, then most recently closed", () => {
  const expired = { ...listing, deadline: "2026-11-30T23:59:00+06:00" };
  const upcoming = { ...listing, deadline: null };
  const closed = { ...listing, concluded: true, deadline: "2026-12-01T23:59:00+06:00" };
  const events = [expired, listing, closed, upcoming];
  assert.deepEqual(sortListings(events, cutoff - 1), [listing, upcoming, closed, expired]);
  assert.deepEqual(sortListings(events, cutoff), [upcoming, listing, closed, expired]);
});

test("recruitment actions honor the opening time, cutoff and explicit status", () => {
  const intake = { status: "open", opensAt: "2027-01-24T12:00:00+06:00", deadline };
  assert.equal(recruitmentIsOpen(intake, null), false);
  assert.equal(recruitmentIsOpen(intake, Date.parse(intake.opensAt) - 1), false);
  assert.equal(recruitmentIsOpen(intake, cutoff - 1), true);
  assert.equal(recruitmentIsOpen(intake, cutoff), false);
  assert.equal(recruitmentIsOpen({ ...intake, status: "closed" }, cutoff - 1), false);
});

test("database rows reject untrusted dates and non-HTTPS registration links", () => {
  const event = {
    id: "listing", slug: "listing", title: "Listing", kind: "competition", starts_at: null,
    deadline, venue: null, summary: "", body: "", register_url: "https://forms.gle/example",
    cover_image: null, team_size: null, concluded: false,
  };
  const settings = { season: "recruitment", recruitment: { deadline, formUrl: event.register_url } };
  assert.equal(eventRow.safeParse(event).success, true);
  assert.equal(settingsRow.safeParse(settings).success, true);
  assert.equal(eventRow.safeParse({ ...event, deadline: "tomorrow" }).success, false);
  assert.equal(eventRow.safeParse({ ...event, register_url: "javascript:alert(1)" }).success, false);
  assert.equal(settingsRow.safeParse({ ...settings, recruitment: { formUrl: "http://example.com" } }).success, false);
});
