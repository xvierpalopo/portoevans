"use client";

import { useEffect, useRef, useState } from "react";
import type { Both } from "@/content/both";
import { BELOW, hold } from "@/lib/ready";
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

/** 2023 until the word starts to turn, 2024 while nobody can read it, 2025 once it faces the front again. */
const stepAt = (p: number) => (p < 0.26 ? 0 : p < 0.62 ? 1 : 2);

/** The name turning around while the page scrolls through it. Metal where there is WebGL, plain letters where there isn’t. */
export function Turn({ lost, gap, gapWhy, won, years }: { lost: Both; gap: Both; gapWhy: Both; won: Both; years: [string, string, string] }) {
  const track = useRef<HTMLElement>(null);
  const pin = useRef<HTMLDivElement>(null);
  const [ready, setReady] = useState(false);
  /** Which of the three years is being told. */
  const [step, setStep] = useState(0);
  const still = useMedia(REDUCED);
  const [before, between, now] = years;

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
      const p = still ? 1 : -top / (height - pin.current!.offsetHeight);
      el.style.setProperty("--t", Math.min(1, Math.max(0, (p - 0.15) / 0.7)).toFixed(4));
      setStep(stepAt(p));
    };
    plain();
    window.addEventListener("scroll", plain, { passive: true });

    void hold(import("../studio/letters")).catch(() => {});
    const open = async () => {
      try {
        const { mountLetters } = await import("../studio/letters");
        if (gone) return;
        const made = await mountLetters({
          canvas,
          track: el,
          pin: pin.current!,
          years: [before, between, now],
          still,
          stepAt,
          onStep: setStep,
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
        void hold(open(), BELOW);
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
  }, [still, before, between, now]);

  return (
    <section ref={track} className="turn" data-ready={ready || undefined} data-step={step}>
      <div ref={pin} className="turn-pin">
        <div className="turn-flat">
          <Reversal />
        </div>
        <div className="wrap turn-say">
          <p className="h2">
            <T v={lost} />
          </p>
          <p className="h2">
            <T v={gap} />
            <small>
              <T v={gapWhy} />
            </small>
          </p>
          <p className="h2">
            <T v={won} />
          </p>
        </div>
      </div>
    </section>
  );
}
