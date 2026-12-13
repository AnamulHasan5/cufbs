"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/auth";
import { emailSchema, fieldErrors, postSchema, profileSchema, type FormState } from "@/lib/forms/schemas";
import { authOrigin } from "@/lib/forms/auth-origin";
import { createSessionClient } from "@/lib/supabase/server";

const NOT_CONFIGURED: FormState = { ok: false, message: "Sign-in is not switched on yet. The site needs its database connected first.", errors: {} };
const SIGNED_OUT: FormState = { ok: false, message: "Your session ended. Sign in again to continue.", errors: {} };
const FAILED = "Something went wrong on our side. Please try again in a minute.";

const text = (data: FormData, key: string): string => {
  const v = data.get(key);
  return typeof v === "string" ? v : "";
};

async function siteOrigin(): Promise<string> {
  const h = await headers();
  const host = h.get("x-forwarded-host") ?? h.get("host");
  const proto = h.get("x-forwarded-proto") ?? "https";
  return authOrigin(host && /^(localhost|127\.0\.0\.1)(:\d+)?$/.test(host) ? `${proto === "https" ? "https" : "http"}://${host}` : "");
}

export async function sendMagicLink(_prev: FormState, data: FormData): Promise<FormState> {
  const parsed = emailSchema.safeParse({ email: text(data, "email"), next: text(data, "next") });
  if (!parsed.success) return { ok: false, message: null, errors: fieldErrors(parsed.error) };
  const db = await createSessionClient();
  if (!db) return NOT_CONFIGURED;

  const redirectTo = `${await siteOrigin()}/auth/callback?next=${encodeURIComponent(parsed.data.next)}`;
  const { error } = await db.auth.signInWithOtp({ email: parsed.data.email, options: { emailRedirectTo: redirectTo, shouldCreateUser: false } });
  if (error && error.code !== "signup_disabled") {
    console.error("[auth] magic link failed", error.message);
    return { ok: false, message: error.status === 429 ? "Too many attempts. Wait a minute and try again." : FAILED, errors: {} };
  }
  return { ok: true, message: "If your email is registered, check your inbox for a one-time sign-in link.", errors: {} };
}

export async function signOut(): Promise<void> {
  const db = await createSessionClient();
  if (db) {
    const { error } = await db.auth.signOut();
    if (error) {
      console.error("[auth] sign-out failed", error.code);
      redirect("/profile?error=signout");
    }
  }
  redirect("/");
}

export async function saveProfile(_prev: FormState, data: FormData): Promise<FormState> {
  const user = await getSessionUser();
  const db = await createSessionClient();
  if (!db) return NOT_CONFIGURED;
  if (!user) return SIGNED_OUT;

  const parsed = profileSchema.safeParse({
    fullName: text(data, "fullName"),
    session: text(data, "session"),
    major: text(data, "major"),
    bio: text(data, "bio"),
    skills: text(data, "skills"),
    facebookUrl: text(data, "facebookUrl"),
    lookingForTeam: data.get("lookingForTeam") === "on",
  });
  if (!parsed.success) return { ok: false, message: null, errors: fieldErrors(parsed.error) };

  const p = parsed.data;
  const { error } = await db
    .from("profiles")
    .update({ full_name: p.fullName, session: p.session, major: p.major, bio: p.bio, skills: p.skills, facebook_url: p.facebookUrl, looking_for_team: p.lookingForTeam })
    .eq("id", user.id).select("id").single();
  if (error) {
    console.error("[profile] update failed", error.message);
    return { ok: false, message: FAILED, errors: {} };
  }
  return { ok: true, message: "Profile saved.", errors: {} };
}

export async function createPost(_prev: FormState, data: FormData): Promise<FormState> {
  const user = await getSessionUser();
  const db = await createSessionClient();
  if (!db) return NOT_CONFIGURED;
  if (!user) return SIGNED_OUT;

  const parsed = postSchema.safeParse({
    competition: text(data, "competition"),
    rolesNeeded: text(data, "rolesNeeded"),
    note: text(data, "note"),
    contact: text(data, "contact"),
  });
  if (!parsed.success) return { ok: false, message: null, errors: fieldErrors(parsed.error) };

  const p = parsed.data;
  const { error } = await db
    .from("teammate_posts")
    .insert({ author_id: user.id, competition: p.competition, roles_needed: p.rolesNeeded, note: p.note, contact: p.contact });
  if (error) {
    console.error("[teammates] insert failed", error.message);
    return { ok: false, message: FAILED, errors: {} };
  }
  revalidatePath("/teammates");
  revalidatePath("/profile");
  redirect("/teammates?posted=1");
}

export async function closePost(data: FormData): Promise<void> {
  const id = text(data, "id");
  const user = await getSessionUser();
  const db = await createSessionClient();
  if (!db || !user) redirect("/login?next=/profile");
  if (!z.uuid().safeParse(id).success) redirect("/profile?error=close");
  const { error } = await db.from("teammate_posts").update({ is_open: false })
    .eq("id", id).eq("author_id", user.id).select("id").single();
  if (error) {
    console.error("[teammates] close failed", error.code);
    redirect("/profile?error=close");
  }
  revalidatePath("/teammates");
  revalidatePath("/profile");
  redirect("/profile");
}
