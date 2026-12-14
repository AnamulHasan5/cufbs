import "server-only";
import { compile } from "html-to-text";
import { z } from "zod";
import { approvedUrl } from "./wordpress-render";

const collections = { blog: "posts", events: "events", seminars: "seminars" } as const;
const entryLimit = 10;
const timeoutMs = 4_000;
const maxHtmlLength = 1_000_000;
const responseByteLimit = 2_000_000;
const errorRow = z.object({ code: z.string() });
const fields = "id,status,title.rendered,content.protected";
const postRow = z.object({
  id: z.int().positive(),
  status: z.string(),
  title: z.object({ rendered: z.string().max(4096) }),
  content: z.object({ rendered: z.string().max(maxHtmlLength).optional(), protected: z.boolean() }),
  excerpt: z.object({ rendered: z.string().max(maxHtmlLength) }).optional(),
  _embedded: z.unknown().optional(),
  cufbs_starts_at: z.unknown().optional(),
});
const mediaRow = z.object({ "wp:featuredmedia": z.array(z.unknown()) });
const imageSize = z.int().positive().max(20_000);
const dimensions = z.object({ width: imageSize, height: imageSize });
const imageRow = z.object({ source_url: z.string(), alt_text: z.string().optional(), media_details: z.unknown().optional() });
const plainText = compile({
  wordwrap: false,
  selectors: [
    { selector: "a", options: { ignoreHref: true } },
    ...["img", "script", "style", "iframe", "svg", "template"].map((selector) => ({ selector, format: "skip" })),
  ],
});

export type EditorialKind = keyof typeof collections;
interface Entry { id: number; title: string; text: string }
interface FeaturedImage { src: string; alt: string; width?: number; height?: number }
interface DetailOptions { base?: unknown; imageOrigins?: string; request?: typeof fetch }
type Unready = { status: "disabled" | "unavailable" | "missing" };
type EditorialResult = Unready | { status: "ready"; entries: readonly Entry[]; page: number; totalPages: number };
type EditorialDetail = Unready | { status: "ready"; title: string; html: string; base: string; imageOrigins: readonly string[]; featured: FeaturedImage | null; startsAt: string | null };
const schedule = z.iso.datetime({ offset: true });

class EditorialError extends Error {}

function validBase(base: unknown): URL {
  const url = typeof base === "string" ? URL.parse(base) : null;
  if (!url || url.protocol !== "https:" || url.username || url.password || /[?#]/.test(url.href) || !/\/wp-json\/wp\/v2\/?$/.test(url.pathname)) {
    throw new EditorialError("Expected an HTTPS /wp-json/wp/v2 base without credentials, query or fragment");
  }
  return url;
}

function endpoint(base: URL, kind: EditorialKind, query: Record<string, string>, id?: number): URL {
  const path = `${base.pathname.replace(/\/$/, "")}/${collections[kind]}${id === undefined ? "" : `/${id}`}`;
  return new URL(`${base.origin}${path}?${new URLSearchParams(query)}`);
}

function titleOf(row: z.infer<typeof postRow>): string {
  if (row.status !== "publish" || row.content.protected) return "";
  return plainText(row.title.rendered).replace(/\s+/g, " ").trim();
}

function parseEntries(payload: unknown, kind: EditorialKind): readonly Entry[] {
  if (!Array.isArray(payload)) throw new EditorialError("Expected a collection array");
  const rows = payload.slice(0, 100).map((row) => postRow.safeParse(row));
  const valid = rows.flatMap((row) => row.success ? [row.data] : []);
  if (rows.length && !valid.length) throw new EditorialError("Collection contains no valid records");
  if (rows.length !== valid.length) console.error(`[wordpress] ${kind}: ignored ${rows.length - valid.length} malformed records`);
  const entries = valid.flatMap((row) => {
    const title = titleOf(row);
    return title ? [{ id: row.id, title, text: plainText(row.excerpt?.rendered ?? row.content.rendered ?? "").trim() }] : [];
  });
  return entries.filter((entry, index) => entries.findIndex(({ id }) => id === entry.id) === index).slice(0, entryLimit);
}

function isDisabled(base: unknown): boolean {
  return base === undefined || (typeof base === "string" && !base.trim());
}

async function get(url: URL, request: typeof fetch): Promise<Response> {
  return request(url, { cache: "no-store", redirect: "error", signal: AbortSignal.timeout(timeoutMs) });
}

async function readJson(response: Response): Promise<unknown> {
  if (!response.body) throw new EditorialError("Empty response body");
  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let bytes = 0;
  let text = "";
  try {
    for (;;) {
      const chunk = await reader.read();
      if (chunk.done) return JSON.parse(text + decoder.decode()) as unknown;
      bytes += chunk.value.byteLength;
      if (bytes > responseByteLimit) throw new EditorialError("Response exceeds 2 MB");
      text += decoder.decode(chunk.value, { stream: true });
    }
  } finally {
    void reader.cancel().catch(() => console.error("[wordpress] response cancellation failed"));
    reader.releaseLock();
  }
}

function report(kind: EditorialKind, error: unknown): Unready {
  const detail = error instanceof EditorialError ? error.message : "request or JSON parsing failed";
  console.error(`[wordpress] ${kind}: ${detail}`);
  return { status: "unavailable" };
}

export async function getEditorial(
  kind: EditorialKind,
  base: unknown = process.env.WORDPRESS_REST_URL,
  request: typeof fetch = fetch,
  page: number = 1,
): Promise<EditorialResult> {
  if (!Number.isSafeInteger(page) || page < 1) return { status: "missing" };
  if (isDisabled(base)) return { status: "disabled" };
  try {
    const url = endpoint(validBase(base), kind, { status: "publish", per_page: String(entryLimit), page: String(page), _fields: `${fields},excerpt.rendered` });
    const response = await get(url, request);
    if (page > 1 && response.status === 400) {
      const error = errorRow.safeParse(await readJson(response));
      if (error.success && error.data.code === "rest_post_invalid_page_number") return { status: "missing" };
    }
    if (!response.ok) throw new EditorialError(`HTTP ${response.status}`);
    const header = response.headers.get("X-WP-TotalPages");
    const total = header !== null && /^\d+$/.test(header) ? Number(header) : NaN;
    if (page > 1 && Number.isSafeInteger(total) && total < page) return { status: "missing" };
    const totalPages = Number.isSafeInteger(total) && total >= page ? total : page;
    return { status: "ready", entries: parseEntries(await readJson(response), kind), page, totalPages };
  } catch (error) {
    return report(kind, error);
  }
}

function featuredImage(embedded: unknown, base: string, origins: readonly string[]): FeaturedImage | null {
  const media = mediaRow.safeParse(embedded);
  if (!media.success) return null;
  const image = imageRow.safeParse(media.data["wp:featuredmedia"][0]);
  if (!image.success) return null;
  const url = approvedUrl(image.data.source_url, base, origins);
  const size = dimensions.safeParse(image.data.media_details);
  return url ? { src: url.href, alt: image.data.alt_text ?? "", ...(size.success ? size.data : {}) } : null;
}

export async function getEditorialDetail(kind: EditorialKind, id: string, {
  base = process.env.WORDPRESS_REST_URL, imageOrigins = process.env.WORDPRESS_IMAGE_ORIGINS, request = fetch,
}: DetailOptions = {}): Promise<EditorialDetail> {
  const numericId = Number(id);
  if (!/^[1-9]\d*$/.test(id) || !Number.isSafeInteger(numericId)) return { status: "missing" };
  if (isDisabled(base)) return { status: "disabled" };
  try {
    const cms = validBase(base);
    const url = endpoint(cms, kind, { _embed: "wp:featuredmedia", _fields: `${fields},content.rendered,cufbs_starts_at,_links,_embedded` }, numericId);
    const response = await get(url, request);
    if (response.status === 404 || response.status === 401) {
      const error = errorRow.safeParse(await readJson(response));
      const missingCode = response.status === 404 ? "rest_post_invalid_id" : "rest_forbidden";
      if (error.success && error.data.code === missingCode) return { status: "missing" };
    }
    if (!response.ok) throw new EditorialError(`HTTP ${response.status}`);
    const row = postRow.safeParse(await readJson(response));
    if (!row.success) throw new EditorialError("Malformed detail record");
    const title = titleOf(row.data);
    if (!title || row.data.id !== numericId) return { status: "missing" };
    if (row.data.content.rendered === undefined) throw new EditorialError("Detail content is missing");
    const origins = [cms.origin, ...(imageOrigins ?? "").split(",").flatMap((value) => {
      const url = URL.parse(value.trim());
      return url?.protocol === "https:" && url.href === `${url.origin}/` ? [url.origin] : [];
    })];
    const date = schedule.safeParse(row.data.cufbs_starts_at);
    return {
      status: "ready", title, html: row.data.content.rendered, base: cms.origin, imageOrigins: origins,
      featured: featuredImage(row.data._embedded, cms.origin, origins),
      startsAt: kind !== "blog" && date.success ? date.data : null,
    };
  } catch (error) {
    return report(kind, error);
  }
}
