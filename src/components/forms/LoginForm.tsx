"use client";

import { useActionState } from "react";
import { sendMagicLink } from "@/app/actions";
import { Notice } from "@/components/page/Notice";
import { EMPTY_FORM } from "@/lib/forms/schemas";
import { Field } from "./Field";
import { SubmitButton } from "./SubmitButton";

interface LoginFormProps {
  next: string;
}

export function LoginForm({ next }: LoginFormProps) {
  const [state, action] = useActionState(sendMagicLink, EMPTY_FORM);
  if (state.ok && state.message) return <Notice tone="ok">{state.message}</Notice>;
  return (
    <>
      {state.message && <Notice>{state.message}</Notice>}
      <form className="form" action={action} noValidate>
        <input type="hidden" name="next" value={next} />
        <Field name="email" label="Email" type="email" autoComplete="email" required error={state.errors.email} hint="We email you a one-time link. No password to remember." />
        <SubmitButton label="Email me a sign-in link" pendingLabel="Sending…" />
      </form>
    </>
  );
}
