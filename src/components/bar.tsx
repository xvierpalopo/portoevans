"use client";

import { usePathname } from "next/navigation";
import { useRef, type ReactNode } from "react";
import { pathFor } from "@/lib/routes";
import { Go, Out, T, useSite } from "./site";

/** The top bar. It scrolls away with the page. Phones get the same links in a full sheet. */
export function Bar({ children }: { children?: ReactNode }) {
  const { lang, swap, nav, links, email, words } = useSite();
  const pathname = usePathname();
  const sheet = useRef<HTMLDialogElement>(null);
  const current = (to: (typeof nav)[number]["to"]) => (pathname.startsWith(pathFor(to, lang)) ? "page" : undefined);
  const language = (
    <button type="button" lang={lang === "id" ? "en" : "id"} onClick={swap}>
      {lang === "id" ? "English" : "Indonesia"}
    </button>
  );
  const close = () => sheet.current?.close();

  return (
    <header className="bar">
      <Go to="home" className="bar-name">
        Evans Kano
      </Go>
      <nav className="bar-links" aria-label="Menu">
        {nav.map(({ to, label }) => (
          <Go key={to} to={to} aria-current={current(to)}>
            <T v={label} />
          </Go>
        ))}
      </nav>
      <div className="bar-side">
        {children}
        {language}
        <button type="button" className="bar-menu" aria-haspopup="dialog" onClick={() => sheet.current?.showModal()}>
          <T v={words.menu} />
        </button>
      </div>
      <dialog ref={sheet} className="sheet" aria-label="Menu">
        <div className="bar">
          <Go to="home" className="bar-name" onClick={close}>
            Evans Kano
          </Go>
          <div className="bar-side">
            {language}
            <button type="button" className="bar-menu" autoFocus onClick={close}>
              <T v={words.close} />
            </button>
          </div>
        </div>
        <ul className="sheet-links">
          {nav.map(({ to, label }) => (
            <li key={to}>
              <Go to={to} aria-current={current(to)} onClick={close}>
                <T v={label} />
              </Go>
            </li>
          ))}
        </ul>
        <p className="sheet-foot">
          {links.map(({ label, href }) => (
            <Out key={label} href={href}>
              {label}
            </Out>
          ))}
          <a href={`mailto:${email}`}>Email</a>
        </p>
      </dialog>
    </header>
  );
}
