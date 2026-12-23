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
          <p className="mt-6 max-w-[36ch] text-lg">
            Write to me about a project, a competition team or a shoot.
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
                  {i === 0 ? "Message on Instagram" : `See ${link.label}`}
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

        <p className="text-[0.9375rem] opacity-80 md:col-span-12">
          {site.fullName}, Depok, Indonesia. Some studio clips here were generated with Google Flow. Product screens and
          recordings are the real thing.
        </p>
      </div>
    </footer>
  );
}
