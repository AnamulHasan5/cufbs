import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { closePost, signOut } from "@/app/actions";
import { ProfileForm } from "@/components/forms/ProfileForm";
import { Notice } from "@/components/page/Notice";
import { PageHead } from "@/components/page/PageHead";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { getMemberArea, type MyPost } from "@/lib/members";
import { formatDate } from "@/lib/time";

export const metadata: Metadata = { title: "My profile", robots: { index: false } };

function MyPosts({ posts }: { posts: readonly MyPost[] }) {
  if (posts.length === 0)
    return (
      <p className="dim">
        No posts yet. <Link href="/teammates/new">Post to the teammate board</Link>.
      </p>
    );
  return (
    <ul className="facts" style={{ listStyle: "none", padding: 0 }}>
      {posts.map((p) => (
        <li key={p.id} style={{ padding: "14px 0", borderBottom: "1px solid var(--line)" }}>
          <b>{p.competition}</b>
          <p className="mono dim" style={{ margin: "6px 0" }}>
            {formatDate(p.createdAt)} · {p.isOpen ? "Open" : "Closed"}
          </p>
          {p.isOpen && (
            <form action={closePost} className="inline-form">
              <input type="hidden" name="id" value={p.id} />
              <button type="submit" className="linkish mono">Close this post</button>
            </form>
          )}
        </li>
      ))}
    </ul>
  );
}

async function ProfileBody({ searchParams }: Pick<PageProps<"/profile">, "searchParams">) {
  if (!isSupabaseConfigured()) return <Notice>Member profiles are not open yet.</Notice>;
  const area = await getMemberArea();
  if (!area) redirect("/login?next=/profile");
  const { error } = await searchParams;
  return (
    <div className="split">
      <div>
        <p className="label">Profile</p>
        <ProfileForm profile={area.profile} />
      </div>
      <aside>
        {error === "close" && <Notice>Could not close the post. Please try again.</Notice>}
        {error === "signout" && <Notice>Could not sign out. Please try again.</Notice>}
        <p className="label">Signed in as</p>
        <p style={{ marginTop: 0, overflowWrap: "anywhere" }}>{area.user.email}</p>
        <form action={signOut}>
          <button type="submit" className="btn btn--line">Sign out</button>
        </form>
        <p className="label" style={{ marginTop: 40 }}>My teammate posts</p>
        <MyPosts posts={area.posts} />
      </aside>
    </div>
  );
}

export default function ProfilePage({ searchParams }: PageProps<"/profile">) {
  return (
    <>
      <PageHead label="Members / profile" title="Your profile." lead="Update your details and manage your teammate posts." />
      <section className="body">
        <Suspense fallback={<p className="mono dim">Loading your profile…</p>}>
          <ProfileBody searchParams={searchParams} />
        </Suspense>
      </section>
    </>
  );
}
