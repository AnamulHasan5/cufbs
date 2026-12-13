import type { ReactNode } from "react";

interface PageHeadProps {
  label: string;
  title: ReactNode;
  lead?: ReactNode;
  actions?: ReactNode;
  /** Small line above the label, e.g. a breadcrumb back link. */
  before?: ReactNode;
}

export function PageHead({ label, title, lead, actions, before }: PageHeadProps) {
  return (
    <header className="phead">
      {before && <p className="phead__back">{before}</p>}
      <div>
        <h1 className="phead__title">{title}</h1>
        <p className="phead__context mono">{label}</p>
      </div>
      {(lead || actions) && (
        <div className="phead__intro">
          {lead && <p className="phead__lead">{lead}</p>}
          {actions && <div className="phead__actions">{actions}</div>}
        </div>
      )}
    </header>
  );
}
