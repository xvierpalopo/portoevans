import Link from "next/link";
import { site } from "@/content/site";

export function SiteFooter() {
  return (
    <footer className="on-backdrop">
      <div className="wrap grid gap-x-6 gap-y-14 py-[var(--section)] md:grid-cols-12">
        <div className="md:col-span-12">
          <h2 data-reveal="wide" className="display text-[clamp(2.6rem,7.4vw,7.5rem)]">
            Need something built, or filmed?
          </h2>
          <p className="mt-6 max-w-[42ch] text-lg">
            Write to me about a project, a competition team or a shoot. If it’s for a deadline tonight, say so in the
            first line.
          </p>
          <ul className="mt-9 flex flex-wrap gap-3">
            {site.email ? (
              <li>
                <a href={`mailto:${site.email}`} className="btn btn-butter">
                  Email me
                </a>
              </li>
            ) : null}
            {site.links.map((link, i) => (
              <li key={link.href}>
                <a href={link.href} className={`btn ${i === 0 && !site.email ? "btn-butter" : "btn-line"}`}>
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
        </div>

        <nav aria-label="Footer" className="md:col-span-12">
          <ul className="flex flex-wrap gap-x-9 gap-y-1 border-t border-paper/35 pt-6 text-lg">
            {site.nav.map((item) => (
              <li key={item.href}>
                <Link href={item.href} className="nav-link inline-block py-1.5">
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="grid gap-4 text-[0.9375rem] md:col-span-12">
          <p>
            On Instagram I’m{" "}
            <a href={site.instagram[0]?.href} className="link">
              {site.instagram[0]?.label}
            </a>
            , or{" "}
            <a href={site.instagram[1]?.href} className="link">
              {site.instagram[1]?.label}
            </a>{" "}
            for the smaller circle.
          </p>
          <p className="max-w-[90ch] opacity-80">
            {site.fullName}. Product screens and recordings are the real thing. A few studio clips were generated with
            Google Flow, and photos that aren’t mine are credited where they appear.
          </p>
        </div>
      </div>
    </footer>
  );
}
