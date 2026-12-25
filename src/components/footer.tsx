import Image from "next/image";
import { site } from "@/content/site";
import { hidden } from "@/lib/routes";
import { Lit } from "./lit";
import { Go, Out, T } from "./site";

export const Footer = () => (
  <Lit as="footer" tone="home" className="foot-page">
    <div className="wrap foot-grid">
      <h2 className="h0">
        <T v={site.contact.title} />
      </h2>
      <div className="foot-say">
        <p className="lead">
          <T v={site.contact.text} />
        </p>
        <div className="row">
          <Out className="btn" href={site.links[0]!.href}>
            Instagram
          </Out>
          <a className="btn btn-line" href={`mailto:${site.email}`}>
            <T v={site.contact.button} />
          </a>
        </div>
      </div>
      <nav className="foot-links" aria-label="Footer">
        <span className="foot-guest" aria-hidden="true">
          <Image src="/assets/cast/vanvan-standing.svg" alt="" width={316} height={907} unoptimized />
        </span>
        <Go to="home">
          <T v={site.home} />
        </Go>
        {site.nav.filter(({ to }) => !hidden.has(to)).map(({ to, label }) => (
          <Go key={to} to={to}>
            <T v={label} />
          </Go>
        ))}
        {site.links.map(({ label, href }) => (
          <Out key={label} href={href}>
            {label}
          </Out>
        ))}
      </nav>
    </div>
  </Lit>
);
