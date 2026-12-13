interface FieldProps {
  name: string;
  label: string;
  error?: string;
  hint?: string;
  type?: "text" | "email" | "url";
  multiline?: boolean;
  defaultValue?: string;
  required?: boolean;
  maxLength?: number;
  autoComplete?: string;
}

/** A labelled input with its hint and error wired up for screen readers. */
export function Field({ name, label, error, hint, type = "text", multiline, defaultValue, required, maxLength, autoComplete }: FieldProps) {
  const id = `f-${name}`;
  const describedBy = [hint ? `${id}-hint` : null, error ? `${id}-err` : null].filter(Boolean).join(" ") || undefined;
  const shared = { id, name, defaultValue, required, maxLength, "aria-invalid": error ? true : undefined, "aria-describedby": describedBy };
  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      {multiline ? <textarea {...shared} /> : <input type={type} autoComplete={autoComplete} {...shared} />}
      {hint && <small id={`${id}-hint`}>{hint}</small>}
      {error && (
        <span id={`${id}-err`} className="field__error">
          {error}
        </span>
      )}
    </div>
  );
}
