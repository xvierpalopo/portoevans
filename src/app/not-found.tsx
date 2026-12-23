import Link from "next/link";
import { PageIntro } from "@/components/page-intro";

export default function NotFound() {
  return (
    <main id="content">
      <PageIntro title="Page not found" lead="The address may have changed. The projects are all on the home page.">
        <Link href="/#work" className="btn justify-self-start">
          See the work
        </Link>
      </PageIntro>
    </main>
  );
}
