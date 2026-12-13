/** Reads for signed-in members. Every query runs as the visitor, so row-level security applies. */
import "server-only";
import { z } from "zod";
import { getSessionUser, type SessionUser } from "./auth";
import { createSessionClient } from "./supabase/server";
import { parseRows, teammateRow } from "./data/rows";
import type { MemberProfile, TeammatePost } from "./types";

const profileRow = z
  .object({
    id: z.string(),
    full_name: z.string(),
    session: z.string().nullable(),
    major: z.string().nullable(),
    bio: z.string().nullable(),
    skills: z.array(z.string()),
    avatar_url: z.string().nullable(),
    looking_for_team: z.boolean(),
    facebook_url: z.string().nullable(),
  })
  .transform(
    (r): MemberProfile => ({
      id: r.id,
      fullName: r.full_name,
      session: r.session,
      major: r.major,
      bio: r.bio,
      skills: r.skills,
      avatarUrl: r.avatar_url,
      lookingForTeam: r.looking_for_team,
      facebookUrl: r.facebook_url,
    }),
  );

export async function getTeammatePosts(): Promise<readonly TeammatePost[] | null> {
  const db = await createSessionClient();
  if (!db) return null;
  const { data, error } = await db.from("teammate_posts")
    .select("id, author_id, competition, roles_needed, note, contact, created_at")
    .eq("is_open", true).order("created_at", { ascending: false }).limit(60);
  if (error) {
    console.error("[members] teammate board read failed", error.code);
    return null;
  }
  return parseRows(teammateRow, data, "teammate post");
}

export interface MyPost {
  id: string;
  competition: string;
  rolesNeeded: readonly string[];
  isOpen: boolean;
  createdAt: string;
}

const myPostRow = z
  .object({ id: z.string(), competition: z.string(), roles_needed: z.array(z.string()), is_open: z.boolean(), created_at: z.string() })
  .transform((r): MyPost => ({ id: r.id, competition: r.competition, rolesNeeded: r.roles_needed, isOpen: r.is_open, createdAt: r.created_at }));

export interface MemberArea {
  user: SessionUser;
  profile: MemberProfile | null;
  posts: readonly MyPost[];
}

/** The signed-in member's profile and posts, or null when signed out. */
export async function getMemberArea(): Promise<MemberArea | null> {
  const user = await getSessionUser();
  const db = await createSessionClient();
  if (!user || !db) return null;

  const [profileRes, postsRes] = await Promise.all([
    db.from("profiles").select("id, full_name, session, major, bio, skills, avatar_url, looking_for_team, facebook_url").eq("id", user.id).maybeSingle(),
    db.from("teammate_posts").select("id, competition, roles_needed, is_open, created_at").eq("author_id", user.id).order("created_at", { ascending: false }),
  ]);
  if (profileRes.error) console.error("[members] profile read failed", profileRes.error);
  if (postsRes.error) console.error("[members] posts read failed", postsRes.error);

  const profile = profileRes.data ? profileRow.safeParse(profileRes.data) : null;
  const posts = Array.isArray(postsRes.data) ? postsRes.data.flatMap((row) => {
    const parsed = myPostRow.safeParse(row);
    return parsed.success ? [parsed.data] : [];
  }) : [];
  return { user, profile: profile?.success ? profile.data : null, posts };
}
