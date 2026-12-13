import type { ReactNode } from "react";
import { EditorialDetail } from "@/components/page/EditorialDetail";

// Supply a build sample without fetching or inventing a WordPress record.
export function generateStaticParams(): { id: string }[] {
  return [{ id: "__empty__" }];
}

export default function DetailPage({ params }: PageProps<"/events/updates/[id]">): ReactNode {
  return <EditorialDetail kind="events" params={params} />;
}
