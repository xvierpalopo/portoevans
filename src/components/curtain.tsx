"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { everything, hold } from "@/lib/ready";
import { setSound } from "@/lib/sound";
import { T, useSite } from "./site";
import "./curtain.css";

/** Nobody waits longer than this, whatever is still missing. curtain.css has a later one for when scripts fail. */
const ENOUGH = 12_000;
const SLOW = 5_000;
/** Someone who said no isn’t asked again after a reload. */
const QUIET = "quiet";

export const Vanvan = () => (
  <span className="waiting-guest">
    <Image src="/assets/cast/vanvan-standing.svg" alt="" width={388} height={907} loading="eager" fetchPriority="high" unoptimized />
  </span>
);

/**
 * Closed until the page can really be used: its fonts, its first pictures and its 3D scene. He walks along the line as
 * far as the loading has come. It belongs to the document, so it comes once and not again between pages. Meanwhile it asks
 * about the song, because a browser only lets a page make sound after a press. With no answer it opens anyway, in silence.
 */
export function Curtain({ ask }: { ask: boolean }) {
  const { words } = useSite();
  const [state, setState] = useState<"shut" | "slow" | "open" | "gone">("shut");
  const [asking, setAsking] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const question = useRef<HTMLDivElement>(null);
  const answered = useRef(() => {});
  const answer = (yes: boolean) => {
    setAsking(false);
    if (yes) setSound(true);
    try {
      if (yes) sessionStorage.removeItem(QUIET);
      else sessionStorage.setItem(QUIET, "1");
    } catch {
      // Private windows can refuse storage. Then the question comes back after a reload.
    }
    answered.current();
  };
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    let left = false;
    void hold(document.fonts.ready);
    if (document.readyState !== "complete") void hold(new Promise((done) => window.addEventListener("load", done, { once: true })));
    const open = () => {
      // Once is enough: the clock below must not bring it back.
      if (left) return;
      left = true;
      clearTimeout(slow);
      clearTimeout(enough);
      el.style.setProperty("--part", "1");
      setState("open");
    };
    const slow = setTimeout(() => setState((now) => (now === "shut" ? "slow" : now)), SLOW);
    const enough = setTimeout(open, ENOUGH);
    let quiet = !ask;
    try {
      quiet ||= sessionStorage.getItem(QUIET) !== null;
    } catch {
      // The same: it simply asks.
    }
    const reply = quiet ? null : new Promise<void>((done) => (answered.current = done));
    if (reply) setAsking(true);
    void Promise.all([everything((part) => el.style.setProperty("--part", part.toFixed(3))), reply]).then(open);
    // The page behind it stays where it is.
    const stay = (event: Event) => event.preventDefault();
    el.addEventListener("wheel", stay, { passive: false });
    el.addEventListener("touchmove", stay, { passive: false });
    return () => {
      left = true;
      clearTimeout(slow);
      clearTimeout(enough);
      el.removeEventListener("wheel", stay);
      el.removeEventListener("touchmove", stay);
    };
  }, [ask]);
  // The page behind the curtain can’t be seen, so the keyboard starts here.
  useEffect(() => {
    if (asking) question.current!.focus({ preventScroll: true });
  }, [asking]);
  useEffect(() => {
    if (state !== "open") return;
    const end = setTimeout(() => setState("gone"), 700);
    return () => clearTimeout(end);
  }, [state]);

  if (state === "gone") return null;
  return (
    <div ref={root} className="curtain" data-open={state === "open" || undefined}>
      <noscript>
        <style>{".curtain{display:none}"}</style>
      </noscript>
      <div className="waiting">
        <Vanvan />
        <span className="waiting-line" />
        <div className="waiting-say">
          {asking ? (
            <div ref={question} className="waiting-ask" role="group" tabIndex={-1} aria-labelledby="ask">
              <p id="ask" className="h3">
                <T v={words.ask} />
              </p>
              <div className="row">
                <button type="button" className="btn" data-sound="none" onClick={() => answer(true)}>
                  <T v={words.withSong} />
                </button>
                <button type="button" className="btn btn-line" data-sound="none" onClick={() => answer(false)}>
                  <T v={words.noSong} />
                </button>
              </div>
            </div>
          ) : (
            <p className="lead" role="status">
              <T v={state === "slow" ? words.slow : words.wait} />
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

/** Between two pages, when the next one isn’t here yet. `Go` calls it in, the new page sends it away. */
export function Waiting() {
  const { words } = useSite();
  return (
    <div className="between">
      <div className="waiting" role="status">
        <Vanvan />
        <span className="waiting-line" />
        <p className="lead">
          <T v={words.wait} />
        </p>
      </div>
    </div>
  );
}
