import type { Metadata } from "next";
import Image from "next/image";
import { PageHead } from "@/components/page/PageHead";
import { getPanel } from "@/lib/data/repo";
import { FBS_POSTS, GOVERNING_BODY_SESSION, SITE } from "@/lib/site";
import type { PanelMember } from "@/lib/types";

export const metadata: Metadata = {
  title: "Executive panel",
  description: "The students who run FBA Business Society this session.",
};

function initials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() ?? "")
    .join("");
}

function Person({ member }: { member: PanelMember }) {
  return (
    <li className="person">
      <div className="person__img">
        {member.photo ? (
          <Image src={member.photo} alt="" fill sizes="(max-width: 1100px) 50vw, 25vw" />
        ) : (
          <span className="person__mono" aria-hidden="true">
            {member.sample ? "FBS" : initials(member.name)}
          </span>
        )}
      </div>
      <span className="person__role mono up">{member.role}</span>
      <p className="person__name">
        {member.name}
        {member.sample && <span className="tag">Sample</span>}
      </p>
      {member.session && <p className="mono dim" style={{ margin: "6px 20px 0" }}>Session {member.session}</p>}
    </li>
  );
}

export default async function PanelPage() {
  const panel = await getPanel();
  const currentRoster = panel.length > 0 && panel.every((member) => member.session === GOVERNING_BODY_SESSION);
  return (
    <>
      <PageHead
        label="Executive panel"
        title={currentRoster ? `${GOVERNING_BODY_SESSION} Governing Body` : "The people running the floor."}
        lead="Meet the students who plan FBS events and run its competitions."
        actions={currentRoster && <a className="btn btn--line" href={FBS_POSTS.governingBody}>View official posters on Facebook</a>}
      />
      <section className="body" aria-label="Panel members">
        {panel.length === 0 ? (
          <div className="empty">
            <p>The executive panel has not been published yet.</p>
            <a className="btn btn--line" href={SITE.facebook}>Follow FBS on Facebook</a>
          </div>
        ) : (
          <ul className="people" style={{ listStyle: "none", margin: 0, padding: 0 }}>
            {panel.map((m) => (
              <Person key={m.id} member={m} />
            ))}
          </ul>
        )}
      </section>
    </>
  );
}
