import type { Metadata } from "next";
import type { ReactNode } from "react";
import { EditorialFeed } from "@/components/page/EditorialFeed";
import { PageHead } from "@/components/page/PageHead";

export const metadata: Metadata = { title: "Blog" };

export default function BlogPage({ searchParams }: PageProps<"/blog">): ReactNode {
  return <><PageHead label="Editorial / blog" title="Blog" /><EditorialFeed kind="blog" searchParams={searchParams} /></>;
}
