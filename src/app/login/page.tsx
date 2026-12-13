import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { LoginForm } from "@/components/forms/LoginForm";
import { Notice } from "@/components/page/Notice";
import { PageHead } from "@/components/page/PageHead";
import { getSessionUser } from "@/lib/auth";
import { safeNext } from "@/lib/forms/schemas";
import { isSupabaseConfigured } from "@/lib/supabase/env";

export const metadata: Metadata = { title: "Sign in", robots: { index: false } };

async function LoginBody({ searchParams }: { searchParams: PageProps<"/login">["searchParams"] }) {
  const params = await searchParams;
  const next = safeNext(typeof params.next === "string" ? params.next : null);
  if (await getSessionUser()) redirect(next);
  if (!isSupabaseConfigured()) return <Notice>Sign-in switches on once the club database is connected.</Notice>;
  return (
    <>
      {params.error === "link" && <Notice>That sign-in link could not be used. Ask for a new one below.</Notice>}
      {params.error === "member" && <Notice>Member access could not be verified. Contact the club if you need help.</Notice>}
      <LoginForm next={next} />
    </>
  );
}

export default function LoginPage({ searchParams }: PageProps<"/login">) {
  return (
    <>
      <PageHead
        label="Members / sign in"
        title="Sign in to the floor."
        lead="Members sign in to post on the teammate board and keep a profile. Use the email you want teams to know you by."
      />
      <section className="body">
        <Suspense fallback={<p className="mono dim">Loading…</p>}>
          <LoginBody searchParams={searchParams} />
        </Suspense>
      </section>
    </>
  );
}
