import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PageHead } from "@/components/page/PageHead";
import { RESOURCES } from "@/lib/data/resources";
import type { ResourceBlock } from "@/lib/types";

export function generateStaticParams(): { slug: string }[] {
  return RESOURCES.map((r) => ({ slug: r.slug }));
}

export async function generateMetadata({ params }: PageProps<"/resources/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const guide = RESOURCES.find((r) => r.slug === slug);
  return guide ? { title: guide.title, description: guide.summary } : { title: "Guide not found" };
}

function Block({ block }: { block: ResourceBlock }) {
  if (block.kind === "h") return <h2>{block.text}</h2>;
  if (block.kind === "list")
    return (
      <ul>
        {block.items.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
    );
  return <p>{block.text}</p>;
}

export default async function GuidePage({ params }: PageProps<"/resources/[slug]">) {
  const { slug } = await params;
  const index = RESOURCES.findIndex((r) => r.slug === slug);
  const guide = RESOURCES[index];
  if (!guide) notFound();
  const next = RESOURCES[(index + 1) % RESOURCES.length];

  return (
    <>
      <PageHead
        before={<Link className="crumb" href="/resources">← All guides</Link>}
        label={`Report ${String(index + 1).padStart(2, "0")} / ${guide.readMinutes} min read / Rating: ${guide.rating}`}
        title={guide.title}
        lead={guide.summary}
      />
      <article className="body reading">
        <div className="prose">
          {guide.body.map((block, i) => (
            <Block key={i} block={block} />
          ))}
        </div>
      </article>
      {next && next.slug !== guide.slug && (
        <section className="body">
          <p className="label">Next report</p>
          <Link className="btn btn--line btn--lg" href={`/resources/${next.slug}`}>
            {next.title} <span aria-hidden="true">→</span>
          </Link>
        </section>
      )}
    </>
  );
}
