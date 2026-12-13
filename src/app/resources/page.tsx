import type { Metadata } from "next";
import { ResearchDesk } from "@/components/home/ResearchDesk";
import { PageHead } from "@/components/page/PageHead";
import { RESOURCES } from "@/lib/data/resources";

export const metadata: Metadata = {
  title: "Prep guides",
  description: "Guides for FBA students: CVs, business cases and interviews.",
};

export default function ResourcesPage() {
  return (
    <>
      <PageHead
        label="Research desk / prep guides"
        title="Read before you compete."
        lead="Short, practical guides written for FBA students. Each one takes less than ten minutes."
      />
      <ResearchDesk guides={RESOURCES} />
    </>
  );
}
