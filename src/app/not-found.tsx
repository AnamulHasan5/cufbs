import Link from "next/link";
import { PageHead } from "@/components/page/PageHead";

export default function NotFound() {
  return (
    <PageHead
      label="404 / delisted"
      title="This listing doesn't exist."
      lead="The page may have moved, or the link was mistyped."
      actions={
        <>
          <Link className="btn btn--red btn--lg" href="/">Back to the floor</Link>
          <Link className="btn btn--line btn--lg" href="/events">See all events</Link>
        </>
      }
    />
  );
}
