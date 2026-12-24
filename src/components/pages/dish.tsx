"use client";

import { useRef, type PointerEvent, type ReactNode } from "react";

/** How a letter answers a finger. Sago bounces, raw fish swims, dry chilli jumps. */
const moves: Record<string, { frames: Keyframe[]; ms: number; easing: string }> = {
  Kapurung: { ms: 900, easing: "ease-out", frames: [{ translate: "0 0" }, { translate: "0 -0.34em", offset: 0.18 }, { translate: "0 0", offset: 0.4 }, { translate: "0 -0.13em", offset: 0.56 }, { translate: "0 0", offset: 0.72 }, { translate: "0 -0.04em", offset: 0.84 }, { translate: "0 0" }] },
  Pacco: { ms: 1100, easing: "ease-in-out", frames: [{ rotate: "0deg", translate: "0 0" }, { rotate: "-13deg", translate: "-0.05em -0.07em" }, { rotate: "11deg", translate: "0.05em 0.05em" }, { rotate: "-6deg", translate: "-0.02em -0.03em" }, { rotate: "0deg", translate: "0 0" }] },
  Dangkot: { ms: 420, easing: "linear", frames: [0, -9, 8, -7, 6, -4, 2, 0].map((a, i) => ({ rotate: `${a}deg`, translate: `0 ${i % 2 ? -0.07 : 0}em` })) },
};

/** A dish’s name in loose letters. Drag a finger or the cursor along it and each letter it touches answers. */
export function Dish({ name, children }: { name: string; children: ReactNode }) {
  const row = useRef<HTMLSpanElement>(null);
  const last = useRef(-1);
  const move = moves[name];

  const play = (i: number, delay = 0) => {
    const letter = row.current?.children[i];
    if (!letter || !move || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (letter.getAnimations().some((a) => (a.currentTime as number) < move.ms * 0.35)) return;
    letter.animate(move.frames, { duration: move.ms, easing: move.easing, delay });
  };
  const over = (e: PointerEvent) => {
    const letters = [...(row.current?.children ?? [])];
    const i = letters.findIndex((el) => {
      const { left, right } = el.getBoundingClientRect();
      return e.clientX >= left && e.clientX < right;
    });
    if (i !== last.current) play(i);
    last.current = i;
  };

  return (
    <div
      onPointerMove={over}
      onPointerDown={over}
      onPointerLeave={() => (last.current = -1)}
      onClick={() => [...name].forEach((_, i) => play(i, i * 45))}
    >
      <dt className="h1">
        <span className="sr-only">{name}</span>
        <span ref={row} aria-hidden="true">
          {[...name].map((letter, i) => (
            <i key={i}>{letter}</i>
          ))}
        </span>
      </dt>
      {children}
    </div>
  );
}
