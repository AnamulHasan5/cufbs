import type { Metadata } from "next";
import type { ReactNode } from "react";
import { EditorialFeed } from "@/components/page/EditorialFeed";
import { PageHead } from "@/components/page/PageHead";

export const metadata: Metadata = { title: "Seminars" };

export default function SeminarsPage({ searchParams }: PageProps<"/seminars">): ReactNode {
  return <><PageHead label="Editorial / seminars" title="Seminars" /><EditorialFeed kind="seminars" searchParams={searchParams} /></>;
}
