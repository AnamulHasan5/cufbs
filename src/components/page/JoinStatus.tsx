"use client";

import { Countdown } from "@/components/live/Countdown";
import { recruitmentIsOpen } from "@/lib/market";
import { SITE } from "@/lib/site";
import { formatClock, formatDate } from "@/lib/time";
import type { RecruitmentInfo } from "@/lib/types";
import { useNow } from "@/lib/useNow";

interface JoinStatusProps {
  recruitment: RecruitmentInfo;
}

const STATUS_TEXT: Record<RecruitmentInfo["status"], string> = {
  upcoming: "Opening soon",
  open: "Registration open",
  interviews: "Interviews in progress",
  closed: "Closed until the next intake",
};

/** The recruitment status pane, with a countdown while registration is open. */
export function JoinStatus({ recruitment }: JoinStatusProps) {
  const now = useNow();
  const deadlinePassed = recruitment.deadline !== null && now !== null && Date.parse(recruitment.deadline) <= now;
  const open = recruitmentIsOpen(recruitment, now);
  const status = recruitment.status === "open" && !open
    ? deadlinePassed ? "Deadline passed" : "Check registration status"
    : STATUS_TEXT[recruitment.status];
  const opensSoon = recruitment.status === "upcoming" && recruitment.opensAt !== null && now !== null && Date.parse(recruitment.opensAt) > now;

  return (
    <div className="split">
      <div>
        <p className="label">Status</p>
        <p style={{ margin: "0 0 20px" }}>
          <span className={`pill ${open ? "pill--open" : "pill--soon"}`}>{status}</span>
        </p>
        {open && recruitment.deadline && (
          <>
            <p className="mono dim" style={{ margin: 0 }}>Registration closes in</p>
            <Countdown target={recruitment.deadline} />
          </>
        )}
        {opensSoon && recruitment.opensAt && (
          <>
            <p className="mono dim" style={{ margin: 0 }}>Registration opens in</p>
            <Countdown target={recruitment.opensAt} />
          </>
        )}
        <div className="phead__actions">
          {open && recruitment.formUrl ? (
            <a className="btn btn--red btn--lg" href={recruitment.formUrl} rel="noopener">
              Open the registration form <span aria-hidden="true">→</span>
            </a>
          ) : (
            <a className="btn btn--red btn--lg" href={SITE.facebook} rel="noopener">
              Follow FBS for the next intake <span aria-hidden="true">→</span>
            </a>
          )}
        </div>
      </div>
      <dl className="facts">
        <div>
          <dt>Intake</dt>
          <dd>{recruitment.title}</dd>
        </div>
        {recruitment.opensAt && (
          <div>
            <dt>Opened</dt>
            <dd>{formatDate(recruitment.opensAt)}</dd>
          </div>
        )}
        {recruitment.deadline && (
          <div>
            <dt>Deadline</dt>
            <dd>
              {formatDate(recruitment.deadline)}, {formatClock(recruitment.deadline)}
            </dd>
          </div>
        )}
        <div>
          <dt>Who can join</dt>
          <dd>Students of the {SITE.faculty}</dd>
        </div>
      </dl>
    </div>
  );
}
