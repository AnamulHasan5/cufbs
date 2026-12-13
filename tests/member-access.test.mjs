import assert from "node:assert/strict";
import { test } from "node:test";
import { createJiti } from "jiti";

const { safeNext } = createJiti(import.meta.url)("../src/lib/forms/schemas.ts");
const base = process.env.SITE_TEST_URL ?? "http://127.0.0.1:3000";

test("sign-in only resumes supported member pages", () => {
  assert.equal(safeNext("/teammates/new"), "/teammates/new");
  for (const value of [null, "/login", "/events", "/profile?again=1", "https://example.invalid/"]) {
    assert.equal(safeNext(value), "/profile");
  }
});

test("failed sign-in callback is private and not cacheable", async () => {
  const response = await fetch(new URL("/auth/callback", base), { redirect: "manual", signal: AbortSignal.timeout(10_000) });
  assert.equal(response.status, 307);
  assert.match(response.headers.get("location"), /\/login\?error=link$/);
  assert.match(response.headers.get("cache-control") ?? "", /\bprivate\b.*\bno-store\b/);
});
