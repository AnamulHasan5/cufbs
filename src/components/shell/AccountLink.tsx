import Link from "next/link";
import { getSessionUser } from "@/lib/auth";

export function SignInLink() {
  return (
    <Link href="/login" className="nav__account">
      Sign in
    </Link>
  );
}

export async function AccountLink() {
  const user = await getSessionUser();
  if (!user) return <SignInLink />;
  return (
    <Link href="/profile" className="nav__account">
      My profile
    </Link>
  );
}
