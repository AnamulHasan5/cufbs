import { NextResponse, type NextRequest } from "next/server";
import { safeNext } from "@/lib/forms/schemas";
import { authOrigin } from "@/lib/forms/auth-origin";
import { createSessionClient } from "@/lib/supabase/server";

function privateRedirect(path: string, origin: string): NextResponse {
  return NextResponse.redirect(new URL(path, origin), { headers: { "Cache-Control": "private, no-store" } });
}

/** Finishes a magic-link sign-in: swaps the one-time code for a session cookie. */
export async function GET(request: NextRequest): Promise<NextResponse> {
  const { searchParams, origin: requestOrigin } = request.nextUrl;
  const origin = authOrigin(requestOrigin);
  const code = searchParams.get("code");
  const next = safeNext(searchParams.get("next"));
  const db = await createSessionClient();

  if (code && db) {
    const { error } = await db.auth.exchangeCodeForSession(code);
    if (!error) {
      const approval = await db.rpc("is_approved_member");
      if (!approval.error && approval.data === true) return privateRedirect(next, origin);
      if (approval.error) console.error("[auth] callback approval failed", approval.error.code);
      const signedOut = await db.auth.signOut({ scope: "local" });
      if (signedOut.error) console.error("[auth] denied session cleanup failed", signedOut.error.code);
      return privateRedirect("/login?error=member", origin);
    }
    console.error("[auth] code exchange failed", error.code);
  }
  return privateRedirect("/login?error=link", origin);
}
