"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { everything, hold } from "@/lib/ready";
import { T, useSite } from "./site";
import "./curtain.css";

/** Nobody waits longer than this, whatever is still missing. curtain.css has a later one for when scripts fail. */
const ENOUGH = 12_000;
const SLOW = 5_000;

const Vanvan = () => (
  <span className="waiting-guest">
    <Image src="/assets/cast/vanvan-standing.svg" alt="" width={388} height={907} loading="eager" fetchPriority="high" unoptimized />
  </span>
);

/**
 * Closed until the page can really be used: its fonts, its first pictures and its 3D scene. He walks along the line as
 * far as the loading has come. It belongs to the document, so it comes once and not again between pages.
 */
export function Curtain() {
  const { words } = useSite();
  const [state, setState] = useState<"shut" | "slow" | "open" | "gone">("shut");
  const root = useRef<HTMLDivElement>(null);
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
    void everything((part) => el.style.setProperty("--part", part.toFixed(3))).then(open);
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
  }, []);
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
      <div className="waiting" role="status">
        <Vanvan />
        <span className="waiting-line" />
        <p className="lead">
          <T v={state === "slow" ? words.slow : words.wait} />
        </p>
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
