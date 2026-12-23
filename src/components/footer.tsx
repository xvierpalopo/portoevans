import { site } from "@/content/site";
import { Go, Out, T } from "./site";

export const Footer = () => (
  <footer className="foot-page">
    <div className="wrap foot-grid">
      <div>
        <h2 className="h2">
          <T v={site.contact.title} />
        </h2>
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
      <nav aria-label="Footer">
        <ul>
          <li>
            <Go to="home">
              <T v={site.home} />
            </Go>
          </li>
          {site.nav.map(({ to, label }) => (
            <li key={to}>
              <Go to={to}>
                <T v={label} />
              </Go>
            </li>
          ))}
        </ul>
        <ul>
          {site.links.map(({ label, href }) => (
            <li key={label}>
              <Out href={href}>{label}</Out>
            </li>
          ))}
        </ul>
      </nav>
    </div>
  </footer>
);
