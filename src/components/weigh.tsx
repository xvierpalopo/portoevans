"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import type { Both } from "@/content/both";
import type { degree } from "@/content/degree";
import { REDUCED } from "@/lib/use-media";
import { T, useSay } from "./site";
import { sfx } from "./head/sfx";

const SIDE = 12;
const ALL = SIDE * SIDE;
type Props = { units: { ai: number[]; cs: number[] }; names: { ai: Both; cs: Both }; credits: Both; words: (typeof degree)["weigh"] };

/** Every credit that isn’t about AI, as one shape. Credits fill the square from the bottom, semester by semester. */
const rest = (ai: number[]) =>
  Array.from({ length: ALL }, (_, i) => i)
    .filter((i) => !ai.includes(i))
    .map((i) => `M${(i % SIDE) * 10 + 0.6} ${(SIDE - 1 - Math.floor(i / SIDE)) * 10 + 0.6}h8.8v8.8h-8.8z`)
    .join("");

/** A number that runs to its new value. */
function useCount(to: number) {
  const [shown, setShown] = useState(to);
  const from = useRef(to);
  useEffect(() => {
    if (from.current === to) return;
    const start = from.current;
    from.current = to;
    if (window.matchMedia(REDUCED).matches) return setShown(to);
    let frame = 0;
    const t0 = performance.now() + 250;
    const run = (now: number) => {
      const t = Math.min(1, Math.max(0, (now - t0) / 700));
      setShown(Math.round(start + (to - start) * (1 - (1 - t) ** 3)));
      if (t < 1) frame = requestAnimationFrame(run);
    };
    frame = requestAnimationFrame(run);
    return () => cancelAnimationFrame(frame);
  }, [to]);
  return shown;
}

const Total = ({ value }: { value: number }) => <strong>{useCount(value)}</strong>;

/** Two degrees on one plank. With everything on it they balance; with only the AI courses left it goes straight down. */
export function Weigh({ units, names, credits, words }: Props) {
  const say = useSay();
  const [only, setOnly] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const touched = useRef(false);

  // It tips by itself once, a moment after someone has seen it level.
  useEffect(() => {
    if (window.matchMedia(REDUCED).matches) return;
    let timer = 0;
    const io = new IntersectionObserver(
      ([entry]) => {
        window.clearTimeout(timer);
        if (!entry?.isIntersecting || touched.current) return;
        timer = window.setTimeout(() => {
          io.disconnect();
          if (!touched.current) setOnly(true);
        }, 1100);
      },
      { threshold: 0.75 },
    );
    io.observe(box.current!);
    return () => {
      window.clearTimeout(timer);
      io.disconnect();
    };
  }, []);
  const pick = (next: boolean) => {
    touched.current = true;
    setOnly(next);
    if (next) sfx.bonk(0.5);
    else sfx.drop();
  };

  return (
    <div className="weigh" data-only={only || undefined}>
      <div className="weigh-pick" role="group">
        <button type="button" aria-pressed={!only} onClick={() => pick(false)}>
          <T v={words.all} />
        </button>
        <button type="button" aria-pressed={only} onClick={() => pick(true)}>
          <T v={words.only} />
        </button>
      </div>
      <dl className="weigh-totals">
        {(["ai", "cs"] as const).map((side) => (
          <div key={side}>
            <dt>
              <T v={names[side]} />
            </dt>
            <dd>
              <Total value={only ? units[side].length : ALL} /> <T v={credits} />
            </dd>
          </div>
        ))}
      </dl>
      <div ref={box} className="weigh-scene" aria-hidden="true">
        <div className="weigh-plank">
          {(["ai", "cs"] as const).map((side) => (
            <div key={side} className="weigh-pile">
              <svg viewBox="0 0 120 120">
                <path d={rest(units[side])} />
              </svg>
              {units[side].map((unit, i) => {
                const x = unit % SIDE;
                const y = Math.floor(unit / SIDE);
                // Where it ends up once everything under it is gone. The few on the right stand in the middle.
                const inset = units[side].length < SIDE ? (SIDE - units[side].length) / 2 : 0;
                return (
                  <i key={unit} style={{ left: `${(x / SIDE) * 100}%`, bottom: `${(y / SIDE) * 100}%`, "--dx": (i % SIDE) + inset - x, "--dy": y - Math.floor(i / SIDE), "--i": i } as CSSProperties} />
                );
              })}
            </div>
          ))}
        </div>
        <div className="weigh-foot" />
      </div>
      <p className="lead" aria-live="polite">
        {say(only ? words.tipped : words.level)}
      </p>
    </div>
  );
}
