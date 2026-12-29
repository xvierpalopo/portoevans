"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef, ViewTransition, type CSSProperties } from "react";
import { pathFor } from "@/lib/routes";
import { meter, setSound, useSound } from "@/lib/sound";
import { REDUCED } from "@/lib/use-media";
import { Go, Out, T, useSite } from "./site";
import "./bar.css";

/** The top bar. It scrolls away with the page. Phones get the same links in a full sheet. */
export function Bar() {
  const { lang, swap, nav, links, email, words } = useSite();
  const pathname = usePathname();
  const sheet = useRef<HTMLDialogElement>(null);
  const current = (to: (typeof nav)[number]["to"]) => (pathname.startsWith(pathFor(to, lang)) ? "page" : undefined);
  const language = (
    <button type="button" data-sound="language" lang={lang === "id" ? "en" : "id"} onClick={(e) => swap(e.currentTarget)}>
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
            {nav.map(({ to, label }, i) => (
              <li key={to} style={{ "--i": i } as CSSProperties}>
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

/** Where each bar stands, how far it reaches and how high it is when nothing plays. One bar per band: low, middle, high. */
const LEVELS = [
  [14.4, 6.2, 0.2],
  [18.3, 8, 0.28],
  [22.2, 5.6, 0.16],
] as const;

/** Music and effects, on every page. Off until it is pressed. The bars show what is really playing. */
function Sound() {
  const { lang, words } = useSite();
  const on = useSound();
  const bars = useRef<(SVGLineElement | null)[]>([]);

  useEffect(() => {
    if (!on || window.matchMedia(REDUCED).matches) return;
    const heights = LEVELS.map(([, , rest]) => rest);
    let frame = requestAnimationFrame(function draw() {
      LEVELS.forEach(([, , rest], i) => {
        const goal = Math.max(rest, Math.min(1, meter(i as 0 | 1 | 2) * 1.35));
        // Up at once, down slowly, like the needle of a real meter.
        heights[i]! += (goal - heights[i]!) * (goal > heights[i]! ? 0.5 : 0.09);
        bars.current[i]?.style.setProperty("transform", `scaleY(${heights[i]!.toFixed(3)})`);
      });
      frame = requestAnimationFrame(draw);
    });
    return () => cancelAnimationFrame(frame);
  }, [on]);

  return (
    <button type="button" className="bar-sound" data-sound="none" aria-pressed={on} aria-label={words.sound[on ? "on" : "off"][lang]} onClick={() => setSound(!on)}>
      <svg viewBox="0 0 24 20" width="24" height="20" aria-hidden="true">
        <path d="M2.4 8v4a.6.6 0 0 0 .6.6h2.3l4 3.3a.5.5 0 0 0 .8-.4V4.5a.5.5 0 0 0-.8-.4l-4 3.3H3a.6.6 0 0 0-.6.6Z" fill="currentColor" stroke="currentColor" strokeWidth="1.2" strokeLinejoin="round" />
        {LEVELS.map(([x, reach, rest], i) => (
          <line key={x} ref={(el) => void (bars.current[i] = el)} className="level" x1={x} x2={x} y1={10 - reach} y2={10 + reach} style={{ "--rest": rest } as CSSProperties} />
        ))}
        <path className="bar-mute" d="m13.6 6.6 6.8 6.8m0-6.8-6.8 6.8" />
      </svg>
    </button>
  );
}
