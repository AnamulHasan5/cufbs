import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { OrderBook } from "@/components/home/OrderBook";
import { Notice } from "@/components/page/Notice";
import { PageHead } from "@/components/page/PageHead";
import { getSessionUser } from "@/lib/auth";
import { getTeammatePosts } from "@/lib/members";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { formatDate } from "@/lib/time";

export const metadata: Metadata = {
  title: "Teammate finder",
  description: "Find teammates for case competitions, or post the roles your team needs.",
};

async function PostedNotice({ searchParams }: { searchParams: PageProps<"/teammates">["searchParams"] }) {
  const { posted } = await searchParams;
  return posted === "1" ? <div className="body"><Notice tone="ok">Your post is on the board.</Notice></div> : null;
}

export default function TeammatesPage({ searchParams }: PageProps<"/teammates">) {
  return (
    <>
      <PageHead
        label="Order book / teammate finder"
        title="Find your team."
        lead="Teams post the roles they need; members answer. Sign in to post, and close your post once the team is full."
        actions={
          <Link className="btn btn--red btn--lg" href="/teammates/new">
            Post to the board <span aria-hidden="true">→</span>
          </Link>
        }
      />
      <Suspense fallback={<p className="body" role="status">Loading the teammate board…</p>}>
        <TeammateBoard searchParams={searchParams} />
      </Suspense>
    </>
  );
}

async function TeammateBoard({ searchParams }: Pick<PageProps<"/teammates">, "searchParams">) {
  if (!isSupabaseConfigured()) return <div className="body"><Notice>The teammate board is not open yet.</Notice></div>;
  if (!(await getSessionUser())) return <div className="body"><Notice><Link href="/login?next=/teammates">Sign in</Link> with your approved member account to view posts.</Notice></div>;
  const posts = await getTeammatePosts();
  if (!posts) return <div className="body"><Notice>Could not load teammate posts. Please try again.</Notice></div>;
  return (
    <>
      <PostedNotice searchParams={searchParams} />
      {posts.length > 0 && <OrderBook posts={posts} label="Depth of the book" />}
      <section className="body" aria-labelledby="all-h">
        <h2 id="all-h" className="label">
          All open posts · {posts.length}
        </h2>
        {posts.length === 0 ? (
          <p className="empty">No open posts yet. Be the first.</p>
        ) : (
          <div className="cards">
            {posts.map((p) => (
              <article key={p.id} className="card">
                <div className="card__top">
                  <span className="mono dim">{formatDate(p.createdAt)}</span>
                  {p.sample && <span className="tag">Sample</span>}
                </div>
                <h3>{p.competition}</h3>
                <ul className="roles" aria-label="Roles needed">
                  {p.rolesNeeded.map((r) => (
                    <li key={r}>{r}</li>
                  ))}
                </ul>
                <p>{p.note}</p>
                <div className="card__foot mono">
                  <span className="dim">{p.authorName}{p.authorSession ? ` · ${p.authorSession}` : ""}</span>
                  <span>{p.contact}</span>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </>
  );
}
