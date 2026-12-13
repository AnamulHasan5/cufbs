"use client";

import { useActionState } from "react";
import { saveProfile } from "@/app/actions";
import { Notice } from "@/components/page/Notice";
import { EMPTY_FORM } from "@/lib/forms/schemas";
import type { MemberProfile } from "@/lib/types";
import { Field } from "./Field";
import { SubmitButton } from "./SubmitButton";

interface ProfileFormProps {
  profile: MemberProfile | null;
}

export function ProfileForm({ profile }: ProfileFormProps) {
  const [state, action] = useActionState(saveProfile, EMPTY_FORM);
  return (
    <form className="form" action={action} noValidate>
      {state.message && <Notice tone={state.ok ? "ok" : "warn"}>{state.message}</Notice>}
      <Field name="fullName" label="Full name" autoComplete="name" required maxLength={80} defaultValue={profile?.fullName} error={state.errors.fullName} />
      <Field name="session" label="Session" maxLength={20} hint="For example 2023–24" defaultValue={profile?.session ?? ""} error={state.errors.session} />
      <Field name="major" label="Major" maxLength={60} defaultValue={profile?.major ?? ""} error={state.errors.major} />
      <Field name="skills" label="Skills" hint="Separate with commas: Excel, research, deck design" defaultValue={profile?.skills.join(", ")} error={state.errors.skills} />
      <Field name="bio" label="About you" multiline maxLength={400} defaultValue={profile?.bio ?? ""} error={state.errors.bio} />
      <Field name="facebookUrl" label="Facebook link" type="url" defaultValue={profile?.facebookUrl ?? ""} error={state.errors.facebookUrl} />
      <div className="field field--check">
        <input id="f-lookingForTeam" type="checkbox" name="lookingForTeam" defaultChecked={profile?.lookingForTeam} />
        <label htmlFor="f-lookingForTeam">I am looking for a team</label>
      </div>
      <SubmitButton label="Save profile" pendingLabel="Saving…" />
    </form>
  );
}
