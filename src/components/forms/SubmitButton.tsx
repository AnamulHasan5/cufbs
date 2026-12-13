"use client";

import { useFormStatus } from "react-dom";

interface SubmitButtonProps {
  label: string;
  pendingLabel: string;
}

export function SubmitButton({ label, pendingLabel }: SubmitButtonProps) {
  const { pending } = useFormStatus();
  return (
    <button type="submit" className="btn btn--red btn--lg" disabled={pending} aria-disabled={pending} style={{ border: 0, cursor: pending ? "wait" : "pointer", justifySelf: "start" }}>
      {pending ? pendingLabel : label}
    </button>
  );
}
