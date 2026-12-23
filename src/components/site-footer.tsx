import Link from "next/link";
import { site } from "@/content/site";

export function SiteFooter() {
  return (
    <footer id="contact" className="on-blue">
      <div className="wrap grid gap-y-14 py-[var(--section)]">
        <div className="grid gap-x-6 gap-y-7 md:grid-cols-12 md:items-end">
          <h2 data-reveal="rise" className="t-hero md:col-span-9">
            Have something to build or film?
          </h2>
          <div className="md:col-span-7">
            <p className="t-lead">I’m open to product work, competition teams and video projects.</p>
            <ul className="mt-8 grid grid-cols-2 gap-2 sm:flex *:grid">
              <li>
                <a href={`mailto:${site.email}`} className="btn btn-butter">
                  Email me
                </a>{" "}
              </li>
              {site.links.map((link) => (
                <li key={link.href}>
                  <a href={link.href} className="btn btn-line">
                    {link.label}
                  </a>{" "}
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="rule grid gap-x-6 gap-y-6 border-t pt-6 md:grid-cols-12">
          <nav aria-label="Footer" className="md:col-span-5">
            <ul className="flex flex-wrap gap-x-7">
              {site.nav.map((item) => (
                <li key={item.href}>
                  <Link href={item.href} className="nav-link">
                    {item.label}
                  </Link>{" "}
                </li>
              ))}
            </ul>
          </nav>
          <p className="t-small quiet max-w-[62ch] md:col-span-7 md:pt-2.5">
            {site.fullName}. Product screens and recordings are real. Clips generated with Google Flow and stock photos are
            labelled where they appear.
          </p>
        </div>
      </div>
    </footer>
  );
}
