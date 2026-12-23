import Link from "next/link";
import { PageIntro } from "@/components/page-intro";

export default function NotFound() {
  return (
    <main id="content">
      <PageIntro title="Lost the frame" lead="This page isn’t here. The projects still are.">
        <Link href="/#work" className="btn btn-butter mt-9">
          Back to work
        </Link>
      </PageIntro>
    </main>
  );
}
