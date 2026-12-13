import assert from "node:assert/strict";
import { test } from "node:test";

const base = process.env.SITE_TEST_URL ?? "http://127.0.0.1:3000";
const demo = /New member orientation|Case cracking clinic|Bizsphere, next edition|Sample team [ABC]|Sample member|Name to be added/i;
const unverified = /interviews? (?:are )?in progress|now being interviewed|being interviewed now/i;
const pages = {
  "/": /FBA Business Society/,
  "/events": /Bizsphere Grand Finale/,
  "/blog": /No blog posts available yet/,
  "/seminars": /No seminars available yet/,
  "/join": /Registration closed/,
  "/events/recruitment-2026-inception": /Registration closed/,
  "/events/bizsphere-grand-finale": /Bizsphere 1\.0 results/,
  "/panel": /2026–27 Governing Body/,
  "/leaderboard": /Bizsphere 1\.0 results/,
  "/teammates": /The teammate board is not open yet/,
  "/profile": /Member profiles are not open yet/,
};

test("gallery features the finale group and links to the new album photos", async () => {
  const response = await fetch(new URL("/gallery", base), { signal: AbortSignal.timeout(30_000) });
  assert.equal(response.status, 200);
  const html = (await response.text()).replaceAll("<!-- -->", "");
  assert.ok(html.includes("<figcaption>Bizsphere attendees pose behind the champion and runner-up placards.</figcaption>"));
  for (const photo of ["finale-group", "champion-trophy", "audience-celebration", "team-q-and-a", "plaque-presentation", "presenter-points-to-slide"]) {
    const path = `/photos/bizsphere-${photo}.webp`;
    assert.ok(html.includes(`href="${path}"`), `Missing gallery link for ${photo}`);
    const asset = await fetch(new URL(path, base), { method: "HEAD", signal: AbortSignal.timeout(30_000) });
    assert.equal(asset.status, 200);
    assert.equal(asset.headers.get("content-type"), "image/webp");
  }
});

for (const [route, expected] of Object.entries(pages)) {
  test(`${route} shows confirmed content only`, async () => {
    const response = await fetch(new URL(route, base), { signal: AbortSignal.timeout(30_000) });
    assert.equal(response.status, 200);
    const html = (await response.text()).replace(/<script\b[^>]*>[\s\S]*?<\/script>|<!-- -->/gi, "");
    assert.doesNotMatch(html, demo);
    assert.doesNotMatch(html, unverified);
    assert.match(html, expected);
    if (route === "/") {
      assert.match(html, /<h1[^>]*>FBA Business Society\b/);
      assert.match(html, /href="#listings"/);
      assert.match(html, /alt="A finalist presenting at the Bizsphere Grand Finale"/);
      assert.doesNotMatch(html, /FBS activity index|LIVE FROM THE FLOOR/);
    }
    if (route === "/join" || route === "/events/recruitment-2026-inception") {
      assert.match(html, /Registration closed on 1 December 2026/);
      assert.match(html, /posted the Inception 1\.0 recap on 7 December/);
      assert.match(html, /href="https:\/\/www\.facebook\.com\/reel\/2047561602560101\/"/);
    }
    if (route === "/events/recruitment-2026-inception") {
      assert.match(html, /class="pill pill--closed">Closed/);
      assert.doesNotMatch(html, /Registration closes in|See results on Facebook/);
    }
    if (route === "/leaderboard" || route === "/events/bizsphere-grand-finale") {
      assert.match(html, /Team Turtle Mafias/);
      assert.match(html, /Team AlphaStrat/);
      assert.match(html, /Team CULT/);
      assert.match(html, /fbid=122137286301465974/);
    }
    if (route === "/panel") {
      const roster = [
        ["shafaat-mahmud", "Shafaat Mahmud", "President"],
        ["muntasir-ahmed", "Muntasir Ahmed", "Vice President"],
        ["muntasir-tasin", "Muntasir Tasin", "Vice President"],
        ["sadman-sakib", "Sadman Sakib", "General Secretary"],
        ["ayesha-rowshan", "Ayesha Rowshan", "Joint Secretary"],
        ["touhidul-islam", "Touhidul Islam", "Organizing Secretary"],
      ];
      const cards = html.match(/<li class="person">[\s\S]*?<\/li>/g) ?? [];
      assert.equal(cards.length, roster.length);
      await Promise.all(roster.map(async ([slug, name, role]) => {
        const path = `/photos/panel/${slug}.webp`;
        const card = cards.find((entry) => entry.includes(`>${name}<`)) ?? "";
        assert.ok(card.includes(`>${role}<`), `${name}: missing role ${role}`);
        assert.ok(card.includes(encodeURIComponent(path)), `${name}: missing portrait`);
        const portrait = await fetch(new URL(path, base), { signal: AbortSignal.timeout(30_000) });
        assert.equal(portrait.status, 200);
        assert.equal(portrait.headers.get("content-type"), "image/webp");
      }));
    }
  });
}
