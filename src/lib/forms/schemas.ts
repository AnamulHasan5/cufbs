/** Validation for everything members can submit. Limits mirror supabase/schema.sql. */
import { z } from "zod";

const trimmed = (max: number) => z.string().trim().max(max);
const optional = (max: number) =>
  trimmed(max)
    .transform((v) => (v.length === 0 ? null : v))
    .nullable();

export const emailSchema = z.object({
  email: z.string().trim().toLowerCase().email("Enter a valid email address."),
  next: z
    .string()
    .optional()
    .transform((v) => safeNext(v)),
});

export const profileSchema = z.object({
  fullName: trimmed(80).min(2, "Enter your name."),
  session: optional(20),
  major: optional(60),
  bio: optional(400),
  skills: trimmed(300).transform((v) =>
    v
      .split(",")
      .map((s) => s.trim())
      .filter((s) => s.length > 0)
      .slice(0, 12),
  ),
  facebookUrl: optional(200).refine(
    (v) => v === null || /^https:\/\/(www\.|m\.)?facebook\.com\//i.test(v),
    "Use a full Facebook link, starting with https://facebook.com/",
  ),
  lookingForTeam: z.boolean(),
});

export const postSchema = z.object({
  competition: trimmed(120).min(2, "Name the competition."),
  rolesNeeded: trimmed(200)
    .transform((v) =>
      v
        .split(",")
        .map((s) => s.trim())
        .filter((s) => s.length > 0)
        .slice(0, 6),
    )
    .refine((roles) => roles.length > 0, "List at least one role."),
  note: trimmed(500).min(10, "Write at least a sentence about the team."),
  contact: trimmed(120).min(3, "Say how people should reach you."),
});

export type ProfileInput = z.infer<typeof profileSchema>;
export type PostInput = z.infer<typeof postSchema>;

export interface FormState {
  ok: boolean;
  message: string | null;
  errors: Readonly<Record<string, string>>;
}

export const EMPTY_FORM: FormState = { ok: false, message: null, errors: {} };

/** Resume only flows that require sign-in. */
export function safeNext(value: string | null | undefined): string {
  return value === "/teammates/new" || value === "/teammates" ? value : "/profile";
}

/** First error message per field, for showing under inputs. */
export function fieldErrors(error: z.ZodError): Record<string, string> {
  return error.issues.reduce<Record<string, string>>((acc, issue) => {
    const key = String(issue.path[0] ?? "form");
    return key in acc ? acc : { ...acc, [key]: issue.message };
  }, {});
}
