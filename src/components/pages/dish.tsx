"use client";

import { useRef, type PointerEvent, type ReactNode } from "react";
import type { Both } from "@/content/both";
import { play as sound } from "@/lib/sound";
import { useSay } from "../site";

/** How a letter answers a finger. Sago bounces, raw fish swims, dry chilli jumps. */
const moves: Record<string, { frames: Keyframe[]; ms: number; easing: string }> = {
  Kapurung: { ms: 900, easing: "ease-out", frames: [{ translate: "0 0" }, { translate: "0 -0.34em", offset: 0.18 }, { translate: "0 0", offset: 0.4 }, { translate: "0 -0.13em", offset: 0.56 }, { translate: "0 0", offset: 0.72 }, { translate: "0 -0.04em", offset: 0.84 }, { translate: "0 0" }] },
  Pacco: { ms: 1100, easing: "ease-in-out", frames: [{ rotate: "0deg", translate: "0 0" }, { rotate: "-13deg", translate: "-0.05em -0.07em" }, { rotate: "11deg", translate: "0.05em 0.05em" }, { rotate: "-6deg", translate: "-0.02em -0.03em" }, { rotate: "0deg", translate: "0 0" }] },
  Dangkot: { ms: 420, easing: "linear", frames: [0, -9, 8, -7, 6, -4, 2, 0].map((a, i) => ({ rotate: `${a}deg`, translate: `0 ${i % 2 ? -0.07 : 0}em` })) },
};

/** A word standing on the ground with its shadow in front of it. The shadow turns and shortens with the scroll. */
export const Standing = ({ name, loose }: { name: string; loose?: boolean }) => (
  <span className="standing">
    <span className="sr-only">{name}</span>
    <span className="standing-cast scrub" aria-hidden="true">
      {loose ? [...name].map((letter, i) => <i key={i}>{letter}</i>) : <i>{name}</i>}
    </span>
    <span className="standing-word" aria-hidden="true">
      {loose ? [...name].map((letter, i) => <i key={i}>{letter}</i>) : name}
    </span>
  </span>
);

export const Subject = ({ v }: { v: Both }) => <Standing name={useSay()(v)} />;

/** A dish’s name in loose letters. Drag a finger or the cursor along it: each letter it touches answers, and so does its shadow. */
export function Dish({ name, children }: { name: string; children: ReactNode }) {
  const row = useRef<HTMLElement>(null);
  const last = useRef(-1);
  const move = moves[name];
  const letters = (part: string) => [...(row.current?.querySelectorAll<HTMLElement>(`.standing-${part} i`) ?? [])];

  const play = (i: number, delay = 0) => {
    const pair = [letters("word")[i], letters("cast")[i]];
    if (!pair[0] || !move || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (pair[0].getAnimations().some((a) => (a.currentTime as number) < move.ms * 0.35)) return;
    sound("tick", { speed: 0.5, pitch: i });
    for (const letter of pair) letter?.animate(move.frames, { duration: move.ms, easing: move.easing, delay });
  };
  const over = (e: PointerEvent) => {
    const i = letters("word").findIndex((el) => {
      const { left, right } = el.getBoundingClientRect();
      return e.clientX >= left && e.clientX < right;
    });
    if (i !== last.current) play(i);
    last.current = i;
  };

  return (
    <div className="dish" data-scrub="cover">
      <dt ref={row} onPointerMove={over} onPointerDown={over} onPointerLeave={() => (last.current = -1)} onClick={() => [...name].forEach((_, i) => play(i, i * 45))}>
        <Standing name={name} loose />
      </dt>
      {children}
    </div>
  );
}
