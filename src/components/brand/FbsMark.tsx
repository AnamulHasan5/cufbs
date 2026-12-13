import { useId } from "react";

type Props = {
  className?: string;
  /** Accessible name. Pass an empty string when a visible wordmark already names the club. */
  title?: string;
};

/**
 * The FBS block mark, traced as a vector from the club's official logo.
 * The slits are cut with a mask, so the mark sits on any background.
 */
export function FbsMark({ className, title = "FBS" }: Props) {
  const maskId = `fbs-cut-${useId()}`;
  const labelled = title.length > 0;

  return (
    <svg
      viewBox="50 45 1900 603"
      className={className}
      role={labelled ? "img" : undefined}
      aria-label={labelled ? title : undefined}
      aria-hidden={labelled ? undefined : true}
      focusable="false"
    >
      <defs>
        <mask id={maskId} maskUnits="userSpaceOnUse">
          <rect x="0" y="0" width="2000" height="700" fill="#fff" />
          <line x1="1895" y1="250" x2="1840" y2="200" stroke="#000" strokeWidth="22" strokeLinecap="round" />
          <line x1="1395" y1="448" x2="1455" y2="500" stroke="#000" strokeWidth="22" strokeLinecap="round" />
        </mask>
      </defs>
      <g fill="currentColor" mask={`url(#${maskId})`}>
        <path d="M58 98Q58 53 103 53H630Q637 53 637 60V250H58Z" />
        <path d="M58 278H637V465Q637 478 628 487L470 632Q462 640 450 640H65Q58 640 58 633Z" />
        <path d="M697 98Q697 53 742 53H1283Q1290 53 1290 60V280Q1290 292 1282 300L1232 345L1282 392Q1290 400 1290 412V633Q1290 640 1283 640H704Q697 640 697 633Z" />
        <path d="M1350 98Q1350 53 1395 53H1935Q1942 53 1942 60V183Q1942 193 1935 200L1895 243L1935 286Q1942 293 1942 303V633Q1942 640 1935 640H1357Q1350 640 1350 633V505Q1350 497 1357 490L1395 455L1357 418Q1350 411 1350 401Z" />
      </g>
    </svg>
  );
}
