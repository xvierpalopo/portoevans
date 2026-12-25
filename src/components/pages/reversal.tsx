"use client";

import { useEffect, useRef, useState } from "react";
import type { Both } from "@/content/both";
import { REDUCED, tick, useMedia } from "@/lib/use-media";
import { sfx } from "../head/sfx";
import { T } from "../site";

/** Spartan on the front, Natraps on the back. --t says how far it has turned: 0 to 1. */
export const Reversal = () => (
  <span className="flip" aria-hidden="true">
    <span>Spartan</span>
    <span>Natraps</span>
  </span>
);

/** The name turning around while the page scrolls through it. Metal where there is WebGL, plain letters where there isn’t. */
export function Turn({ lost, won, years }: { lost: Both; won: Both; years: [string, string] }) {
  const track = useRef<HTMLElement>(null);
  const pin = useRef<HTMLDivElement>(null);
  const [ready, setReady] = useState(false);
  const [after, setAfter] = useState(false);
  const still = useMedia(REDUCED);
  const [before, now] = years;

  useEffect(() => {
    let gone = false;
    let engine: { destroy: () => void } | undefined;
    const el = track.current!;
    // A fresh canvas every time: one that has been let go of never gets its context back.
    const canvas = document.createElement("canvas");
    canvas.ariaHidden = "true";
    pin.current!.prepend(canvas);

    const plain = () => {
      const { top, height } = el.getBoundingClientRect();
      const t = still ? 1 : Math.min(1, Math.max(0, (-top / (height - window.innerHeight) - 0.15) / 0.7));
      el.style.setProperty("--t", t.toFixed(4));
      setAfter(t > 0.5);
    };
    plain();
    window.addEventListener("scroll", plain, { passive: true });

    const open = async () => {
      try {
        const { mountLetters } = await import("../studio/letters");
        if (gone) return;
        const made = await mountLetters({
          canvas,
          track: el,
          pin: pin.current!,
          years: [before, now],
          still,
          onWon: setAfter,
          onTouch(power) {
            tick();
            sfx.bonk(power * 0.6);
          },
        });
        if (gone) return made.destroy();
        engine = made;
        window.removeEventListener("scroll", plain);
        setReady(true);
      } catch (error) {
        console.info("The letters stay flat on this device.", error);
      }
    };
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return;
        io.disconnect();
        void open();
      },
      { rootMargin: "100% 0px" },
    );
    io.observe(el);
    return () => {
      gone = true;
      io.disconnect();
      window.removeEventListener("scroll", plain);
      engine?.destroy();
      canvas.remove();
      setReady(false);
    };
  }, [still, before, now]);

  return (
    <section ref={track} className="turn" data-ready={ready || undefined} data-after={after || undefined}>
      <div ref={pin} className="turn-pin">
        <div className="turn-flat">
          <Reversal />
        </div>
        <div className="wrap turn-say">
          <p className="h2">
            <T v={lost} />
          </p>
          <p className="h2">
            <T v={won} />
          </p>
        </div>
      </div>
    </section>
  );
}
