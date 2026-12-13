import { Suspense, type ReactNode } from "react";
import Link from "next/link";
import { getEditorial, type EditorialKind } from "@/lib/data/wordpress";
import { Notice } from "./Notice";

const labels = { blog: "Blog posts", events: "Event updates", seminars: "Seminars" } as const;

interface EditorialFeedProps {
  kind: EditorialKind;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

export function EditorialFeed(props: EditorialFeedProps): ReactNode {
  return (
    <Suspense fallback={props.kind === "events" ? null : <p className="body" role="status">Loading editorial content…</p>}>
      <FeedContent {...props} />
    </Suspense>
  );
}

async function FeedContent({ kind, searchParams }: EditorialFeedProps): Promise<ReactNode> {
  const { editorialPage } = await searchParams;
  const page = editorialPage === undefined ? 1 : typeof editorialPage === "string" && /^[1-9]\d*$/.test(editorialPage) ? Number(editorialPage) : 0;
  const result = await getEditorial(kind, undefined, undefined, page);
  const label = labels[kind];
  if (kind === "events" && (result.status === "disabled" || (result.status === "ready" && !result.entries.length && result.page === 1 && result.totalPages === 1))) return null;
  const path = kind === "events" ? "/events/updates" : `/${kind}`;
  const Heading = kind === "events" ? "h3" : "h2";

  return (
    <section className="body" aria-label={label}>
      <div className="prose editorial-feed">
        {kind === "events" && <h2>{label}</h2>}
        {result.status === "unavailable" && <Notice>{`${label} temporarily unavailable.`}</Notice>}
        {result.status === "missing" && <p>Page not found. <Link href={`/${kind}`}>Back to first page</Link></p>}
        {(result.status === "disabled" || (result.status === "ready" && !result.entries.length)) && <p>{`No ${label.toLowerCase()} available yet.`}</p>}
        {result.status === "ready" && result.entries.map(({ id, title, text }) => (
          <article key={id}>
            <Heading><Link href={`${path}/${id}`}>{title}</Link></Heading>
            {text && <p>{text}</p>}
          </article>
        ))}
        {result.status === "ready" && result.totalPages > 1 && (
          <nav aria-label={`${label} pagination`}>
            {result.page > 1 && <Link href={`/${kind}?editorialPage=${result.page - 1}`}>Newer</Link>}
            {` Page ${result.page} of ${result.totalPages} `}
            {result.page < result.totalPages && <Link href={`/${kind}?editorialPage=${result.page + 1}`}>Older</Link>}
          </nav>
        )}
      </div>
    </section>
  );
}
