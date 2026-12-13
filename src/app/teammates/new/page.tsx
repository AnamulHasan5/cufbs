import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { PostForm } from "@/components/forms/PostForm";
import { Notice } from "@/components/page/Notice";
import { PageHead } from "@/components/page/PageHead";
import { getSessionUser } from "@/lib/auth";
import { isSupabaseConfigured } from "@/lib/supabase/env";

export const metadata: Metadata = { title: "Post to the teammate board", robots: { index: false } };

async function NewPostBody() {
  if (!isSupabaseConfigured()) return <Notice>Posting switches on once the club database is connected.</Notice>;
  if (!(await getSessionUser())) redirect("/login?next=/teammates/new");
  return <PostForm />;
}

export default function NewPostPage() {
  return (
    <>
      <PageHead
        before={<Link className="crumb" href="/teammates">← Teammate board</Link>}
        label="Order book / new post"
        title="Place an order."
        lead="Say which competition, which roles you need and how to reach you. Your post stays open until you close it from your profile."
      />
      <section className="body">
        <Suspense fallback={<p className="mono dim">Loading…</p>}>
          <NewPostBody />
        </Suspense>
      </section>
    </>
  );
}
