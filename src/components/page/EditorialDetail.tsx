import { Suspense, type ReactNode } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getEditorialDetail, type EditorialKind } from "@/lib/data/wordpress";
import { renderEditorialHtml } from "@/lib/data/wordpress-render";
import { formatClock, formatDate } from "@/lib/time";
import { Notice } from "./Notice";
import { PageHead } from "./PageHead";

const labels = { blog: "Blog", events: "Event updates", seminars: "Seminars" } as const;

interface EditorialDetailProps {
  kind: EditorialKind;
  params: Promise<{ id: string }>;
}

export function EditorialDetail(props: EditorialDetailProps): ReactNode {
  return <Suspense fallback={<p className="body" role="status">Loading editorial content…</p>}><DetailContent {...props} /></Suspense>;
}

async function DetailContent({ kind, params }: EditorialDetailProps): Promise<ReactNode> {
  const { id } = await params;
  const detail = await getEditorialDetail(kind, id);
  const label = labels[kind];
  const back = <Link className="crumb" href={`/${kind}`}>{`← ${label}`}</Link>;
  if (detail.status === "unavailable") return <><PageHead before={back} label={label} title="Temporarily unavailable" /><section className="body"><Notice>Please try again later.</Notice></section></>;
  if (detail.status !== "ready") notFound();
  const begins = detail.startsAt && <time dateTime={detail.startsAt}>{`${formatDate(detail.startsAt)}, ${formatClock(detail.startsAt)}`}</time>;
  return (
    <>
      <PageHead before={back} label={label} title={detail.title} lead={begins} />
      <article className="body reading">
        <div className="prose" style={{ overflowWrap: "anywhere" }}>
          {detail.featured && (
            // Browser loads validated CMS URLs directly; no server-side proxy.
            // eslint-disable-next-line @next/next/no-img-element
            <img src={detail.featured.src} alt={detail.featured.alt} width={detail.featured.width} height={detail.featured.height} referrerPolicy="no-referrer" style={{ maxWidth: "100%", height: "auto" }} />
          )}
          {renderEditorialHtml(detail.html, detail.base, detail.imageOrigins)}
        </div>
      </article>
    </>
  );
}
