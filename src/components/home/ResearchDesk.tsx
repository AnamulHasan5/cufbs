import Link from "next/link";
import type { Resource } from "@/lib/types";

interface ResearchDeskProps {
  guides: readonly Resource[];
}

export function ResearchDesk({ guides }: ResearchDeskProps) {
  return (
    <section className="body" id="research" aria-labelledby="research-h">
      <h2 id="research-h" className="sr">Prep guides</h2>
      <ul className="guide-index">
        {guides.map((guide) => (
          <li key={guide.slug}>
            <Link href={`/resources/${guide.slug}`}>
              <span className="mono guide-index__time">{guide.readMinutes} min read</span>
              <div>
                <h3>{guide.title}</h3>
                <p>{guide.summary}</p>
              </div>
              <span className="guide-index__action" aria-hidden="true">Read guide ↗</span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
