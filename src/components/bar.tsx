"use client";

import { usePathname } from "next/navigation";
import { useRef, ViewTransition } from "react";
import { pathFor } from "@/lib/routes";
import { setSound, useSound } from "@/lib/sound";
import { sfx } from "./head/sfx";
import { Go, Out, T, useSite } from "./site";

/** The top bar. It scrolls away with the page. Phones get the same links in a full sheet. */
export function Bar() {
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
    // The one thing every page shares. React only starts a page transition when something it tracks takes part.
    <ViewTransition name="bar" share="bar" default="none">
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
          <Sound />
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
    </ViewTransition>
  );
}

/** Music and effects, on every page. Off until it is pressed. */
function Sound() {
  const { lang, words } = useSite();
  const on = useSound();
  return (
    <button
      type="button"
      className="bar-sound"
      aria-pressed={on}
      aria-label={words.sound[on ? "on" : "off"][lang]}
      onClick={() => {
        setSound(!on);
        sfx.hello();
      }}
    >
      <svg viewBox="0 0 20 20" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M3 7.8v4.4h2.8L10 15.6V4.4L5.8 7.8Z" fill="currentColor" />
        <path d={on ? "M13 7.4a3.7 3.7 0 0 1 0 5.2M15.3 5a7 7 0 0 1 0 10" : "m13.4 8 4 4m0-4-4 4"} />
      </svg>
    </button>
  );
}
