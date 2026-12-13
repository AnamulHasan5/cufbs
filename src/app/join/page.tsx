import type { Metadata } from "next";
import { JoinStatus } from "@/components/page/JoinStatus";
import { PageHead } from "@/components/page/PageHead";
import { getSettings } from "@/lib/data/repo";
import { FBS_POSTS, INCEPTION_2026, SITE } from "@/lib/site";

export const metadata: Metadata = {
  title: "Join FBS",
  description: "How to join FBA Business Society: recruitment status, deadlines and the steps from form to interview.",
};

export default async function JoinPage() {
  const { recruitment } = await getSettings();
  return (
    <>
      <PageHead
        label={`Membership / ${recruitment.title}${recruitment.campaign ? ` · ${recruitment.campaign}` : ""}`}
        title="Get listed with FBS."
        lead={recruitment.summary || `FBS membership is for students of the ${SITE.faculty}.`}
        actions={recruitment.campaign === "Inception" && recruitment.deadline !== null && Date.parse(recruitment.deadline) === Date.parse(INCEPTION_2026.deadline) && (
          <a className="btn btn--line" href={FBS_POSTS.inceptionRecap}>Watch the Inception 1.0 recap</a>
        )}
      />
      <section className="body" aria-label="Recruitment status">
        <JoinStatus recruitment={recruitment} />
      </section>
      {recruitment.steps.length > 0 && (
        <section className="sec" aria-labelledby="steps-h">
          <div className="sec__head">
            <p className="label">How it works</p>
            <h2 id="steps-h" className="h2">
              Four steps
              <br />
              to the floor.
            </h2>
          </div>
          <ol className="steps">
            {recruitment.steps.map((step) => (
              <li key={step}>{step}</li>
            ))}
          </ol>
        </section>
      )}
    </>
  );
}
