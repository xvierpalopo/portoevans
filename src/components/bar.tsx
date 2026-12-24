"use client";

import { usePathname } from "next/navigation";
import { useRef, ViewTransition, type CSSProperties } from "react";
import { pathFor } from "@/lib/routes";
import { setSound, useSound } from "@/lib/sound";
import { sfx } from "./head/sfx";
import { Go, Out, T, useSite } from "./site";
import "./bar.css";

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

/** Place, reach, height at rest and seconds per swing. Three paces that never line up. */
const LEVELS = [
  [14.4, 4.2, 0.5, 0.92],
  [18.3, 6.4, 0.62, 1.27],
  [22.2, 3.6, 0.42, 1.06],
] as const;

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
      <svg viewBox="0 0 24 20" width="24" height="20" aria-hidden="true">
        <path d="M2.4 8v4a.6.6 0 0 0 .6.6h2.3l4 3.3a.5.5 0 0 0 .8-.4V4.5a.5.5 0 0 0-.8-.4l-4 3.3H3a.6.6 0 0 0-.6.6Z" fill="currentColor" stroke="currentColor" strokeWidth="1.2" strokeLinejoin="round" />
        {LEVELS.map(([x, reach, rest, pace]) => (
          <line key={x} className="level" x1={x} x2={x} y1={10 - reach} y2={10 + reach} style={{ "--rest": rest, "--dot": (1.2 / (reach + 1.2)).toFixed(3), "--pace": `${pace}s` } as CSSProperties} />
        ))}
        <g>
          <line x1="1.6" y1="3.4" x2="12.4" y2="16.6" />
          <line x1="1.6" y1="3.4" x2="12.4" y2="16.6" />
        </g>
      </svg>
    </button>
  );
}
