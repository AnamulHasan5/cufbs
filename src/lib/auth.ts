import "server-only";
import { createSessionClient } from "./supabase/server";

export interface SessionUser {
  id: string;
  email: string | null;
}

/** The signed-in member, verified with Supabase Auth. Null when signed out or unconfigured. */
export async function getSessionUser(): Promise<SessionUser | null> {
  const db = await createSessionClient();
  if (!db) return null;
  const { data, error } = await db.auth.getUser();
  if (error || !data.user) return null;
  const approval = await db.rpc("is_approved_member");
  if (approval.error) console.error("[auth] member approval check failed", approval.error.code);
  if (approval.error || approval.data !== true) return null;
  return { id: data.user.id, email: data.user.email ?? null };
}
