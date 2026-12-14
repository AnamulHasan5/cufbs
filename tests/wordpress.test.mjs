import assert from "node:assert/strict";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import { createJiti } from "jiti";

const jiti = createJiti(import.meta.url, {
  alias: { "server-only": fileURLToPath(new URL("../node_modules/server-only/empty.js", import.meta.url)) },
});
const { getEditorial, getEditorialDetail } = jiti("../src/lib/data/wordpress.ts");
const { renderEditorialHtml } = jiti("../src/lib/data/wordpress-render.ts");
const { renderToStaticMarkup } = jiti("react-dom/server");
const base = "https://example.invalid/subsite/wp-json/wp/v2/";
const post = {
  id: 42,
  status: "publish",
  title: { rendered: "Markets &amp; বাংলা 🌱" },
  content: { protected: false, rendered: '<p>First &lt;tag&gt;.</p><script>hidden()</script><p><a href="javascript:void(0)">Read</a> &#8212; again.</p><img src="image.png">' },
};

test("collections are separate; only published, unprotected content becomes plain text", async () => {
  const kinds = [["blog", "posts"], ["events", "events"], ["seminars", "seminars"]];
  await Promise.all(kinds.map(async ([kind, collection]) => {
    const result = await getEditorial(kind, base, async (url, options) => {
      assert.equal(url.pathname, `/subsite/wp-json/wp/v2/${collection}`);
      assert.equal(url.searchParams.get("status"), "publish");
      assert.equal(url.searchParams.get("per_page"), "10");
      assert.equal(options.redirect, "error");
      assert.equal(options.cache, "no-store");
      assert.ok(options.signal instanceof AbortSignal);
      return Response.json([
        { ...post, id: 2, status: "draft" },
        { ...post, id: 3, content: { ...post.content, protected: true } },
        { ...post, id: 4, title: { rendered: "" } },
        null,
        post,
      ]);
    });
    assert.deepEqual(result, { status: "ready", page: 1, totalPages: 1, entries: [{ id: 42, title: "Markets & বাংলা 🌱", text: "First <tag>.\n\nRead — again." }] });
  }));
});

test("missing config is disabled; invalid config never sends requests", async () => {
  const neverFetch = async () => assert.fail("unexpected fetch");
  assert.deepEqual(await getEditorial("blog", " ", neverFetch), { status: "disabled" });
  for (const invalid of [null, "invalid", "http://example.invalid/wp-json/wp/v2", "https://user:pw@example.invalid/wp-json/wp/v2", `${base}?token=value`, `${base}#fragment`, "https://example.invalid/"]) {
    assert.deepEqual(await getEditorial("blog", invalid, neverFetch), { status: "unavailable" });
  }
});

test("empty and unavailable collections stay distinct", async () => {
  assert.deepEqual(await getEditorial("seminars", base, async () => Response.json([])), { status: "ready", page: 1, totalPages: 1, entries: [] });
  for (const response of [Response.json([null]), Response.json(null), Response.json({}, { status: 404 }), new Response("bad JSON")]) {
    assert.deepEqual(await getEditorial("events", base, async () => response), { status: "unavailable" });
  }
  assert.deepEqual(await getEditorial("events", base, async () => { throw new Error("connection refused"); }), { status: "unavailable" });
});

test("oversized collections are bounded and duplicate IDs render once", async () => {
  const small = { ...post, content: { protected: false } };
  const entries = [small, small, ...Array.from({ length: 10_000 }, (_, i) => ({ ...small, id: i + 100 }))];
  const result = await getEditorial("blog", base, async () => Response.json(entries));
  assert.equal(result.status, "ready");
  assert.equal(result.entries.length, 10);
  assert.equal(new Set(result.entries.map(({ id }) => id)).size, 10);
});

test("feed pagination uses WordPress totals and rejects invalid or out-of-range pages", async () => {
  const result = await getEditorial("blog", base, async (url) => {
    assert.equal(url.searchParams.get("page"), "2");
    return Response.json([post], { headers: { "X-WP-TotalPages": "3" } });
  }, 2);
  assert.equal(result.page, 2);
  assert.equal(result.totalPages, 3);
  const unexpected = async () => assert.fail("unexpected fetch");
  for (const page of [0, -1, 1.25, Infinity, "2"]) {
    assert.deepEqual(await getEditorial("blog", base, unexpected, page), { status: "missing" });
  }
  assert.deepEqual(await getEditorial("blog", base, async () => Response.json({ code: "rest_post_invalid_page_number" }, { status: 400 }), 9), { status: "missing" });
  assert.deepEqual(await getEditorial("blog", base, async () => Response.json([], { headers: { "X-WP-TotalPages": "0" } }), 2), { status: "missing" });
});

test("detail fetch uses stable IDs, separates namespaces and validates featured media", async () => {
  const feature = { source_url: "https://media.example.invalid/photo.jpg", alt_text: "Speaker", media_details: { width: 1200, height: 800 } };
  const options = { base, imageOrigins: "https://media.example.invalid" };
  for (const [kind, endpoint] of [["blog", "posts"], ["events", "events"], ["seminars", "seminars"]]) {
    const result = await getEditorialDetail(kind, "42", { ...options, request: async (url) => {
      assert.equal(url.pathname, `/subsite/wp-json/wp/v2/${endpoint}/42`);
      assert.equal(url.searchParams.get("_embed"), "wp:featuredmedia");
      return Response.json({ ...post, cufbs_starts_at: "2027-01-25T09:30:00+06:00", _embedded: { "wp:featuredmedia": [feature] } });
    } });
    assert.equal(result.status, "ready");
    assert.deepEqual(result.featured, { src: feature.source_url, alt: feature.alt_text, width: 1200, height: 800 });
    assert.ok(result.html.includes("First"));
    assert.equal(result.startsAt, kind === "blog" ? null : "2027-01-25T09:30:00+06:00");
  }
  const never = async () => assert.fail("unexpected fetch");
  for (const id of ["0", "01", "../42", "42?admin=1", "9007199254740992"]) {
    assert.deepEqual(await getEditorialDetail("blog", id, { ...options, request: never }), { status: "missing" });
  }
  for (const response of [Response.json({ ...post, id: 7 }), Response.json({ ...post, status: "draft" }), Response.json({ ...post, content: { ...post.content, protected: true } }), Response.json({ code: "rest_post_invalid_id" }, { status: 404 })]) {
    assert.deepEqual(await getEditorialDetail("blog", "42", { ...options, request: async () => response }), { status: "missing" });
  }
  const denied = await getEditorialDetail("blog", "42", { ...options, request: async () => Response.json({ ...post, _embedded: { "wp:featuredmedia": [{ ...feature, source_url: "https://media.example.invalid.attacker.invalid/image.jpg" }] } }) });
  assert.equal(denied.featured, null);
});

test("detail distinguishes WordPress missing IDs from upstream access errors", async () => {
  const unpublished = await getEditorialDetail("blog", "42", { base, request: async () => Response.json({ code: "rest_forbidden" }, { status: 401 }) });
  assert.equal(unpublished.status, "missing");
  for (const status of [401, 403, 404]) {
    const result = await getEditorialDetail("blog", "42", { base, request: async () => Response.json({ code: "rest_no_route" }, { status }) });
    assert.equal(result.status, "unavailable");
  }
});

test("oversized response is cancelled before JSON parsing even without content-length", async () => {
  let cancelled = false;
  const chunk = new Uint8Array(700_000).fill(32);
  const stream = new ReadableStream({ pull(controller) { controller.enqueue(chunk); }, cancel() { cancelled = true; } });
  const result = await getEditorial("blog", base, async () => new Response(stream));
  assert.equal(result.status, "unavailable");
  assert.equal(cancelled, true);
});

test("WordPress footnotes stay in the article and table footers remain semantic", () => {
  const html = '<p><a href="#note-1">Note</a></p><p id="note-1">Source</p><table><tfoot><tr><td>Total</td></tr></tfoot></table>';
  const output = renderToStaticMarkup(renderEditorialHtml(html, base, []));
  assert.match(output, /href="#editorial-note-1"/);
  assert.match(output, /id="editorial-note-1"/);
  assert.match(output, /<tfoot><tr><td>Total<\/td><\/tr><\/tfoot>/);
});

test("detail markup keeps formatting and approved images without untrusted DOM attributes", () => {
  const html = `<h2>Full story</h2><p><strong>Bold</strong> &lt;tag&gt; <a href="java&#x73;cript:alert(1)">bad link</a><a href="/source">safe link</a></p><script>script text</script><svg><text>hidden svg</text></svg><iframe src="https://evil.invalid"></iframe><img alt="speaker" src="/uploads/p.jpg" onerror="alert(1)" srcset="https://evil.invalid/track 2x"/><img src="https://evil.invalid/a.jpg"><img src="https://example.invalid@evil.invalid/a.jpg"><img src="http://example.invalid/a.jpg">`;
  const output = renderToStaticMarkup(renderEditorialHtml(html, "https://example.invalid", ["https://example.invalid"]));
  assert.match(output, /<h2>Full story<\/h2>/);
  assert.match(output, /<strong>Bold<\/strong> &lt;tag&gt; bad link/);
  assert.match(output, /href="https:\/\/example.invalid\/source"/);
  assert.match(output, /src="https:\/\/example.invalid\/uploads\/p.jpg"/);
  assert.doesNotMatch(output, /script text|hidden svg|evil.invalid|onerror|srcset|javascript|iframe/);
  assert.equal((output.match(/<img\b/g) ?? []).length, 1);
});
