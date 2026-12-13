"use client";

import { useActionState } from "react";
import { createPost } from "@/app/actions";
import { Notice } from "@/components/page/Notice";
import { EMPTY_FORM } from "@/lib/forms/schemas";
import { Field } from "./Field";
import { SubmitButton } from "./SubmitButton";

export function PostForm() {
  const [state, action] = useActionState(createPost, EMPTY_FORM);
  return (
    <form className="form" action={action} noValidate>
      {state.message && <Notice>{state.message}</Notice>}
      <Field name="competition" label="Competition" required maxLength={120} hint="Which competition is the team entering?" error={state.errors.competition} />
      <Field name="rolesNeeded" label="Roles you need" required hint="Separate with commas: finance modelling, presenter" error={state.errors.rolesNeeded} />
      <Field name="note" label="About the team" multiline required maxLength={500} error={state.errors.note} />
      <Field name="contact" label="How to reach you" required maxLength={120} hint="Shown publicly. A Facebook profile link or 'Message me on Facebook' works well." error={state.errors.contact} />
      <SubmitButton label="Post to the board" pendingLabel="Posting…" />
    </form>
  );
}
