import assert from "node:assert/strict";
import { test } from "node:test";

const base = process.env.SITE_TEST_URL ?? "http://127.0.0.1:3000";

test("event listings expose native links instead of overriding link roles", async () => {
  const response = await fetch(new URL("/events", base));
  assert.equal(response.status, 200);
  const html = await response.text();
  const links = html.match(/<a\b[^>]*href="\/events\/(?!updates\/)[^"]+"[^>]*>/g) ?? [];
  assert.ok(links.length > 0, "expected at least one event link");
  for (const link of links) assert.doesNotMatch(link, /\brole="row"/);
});
