"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import type { degree, semesters } from "@/content/degree";
import { feels, Flick, project, rubber, springs } from "@/lib/spring";
import { REDUCED, tick } from "@/lib/use-media";
import { T, useSay } from "./site";
import { sfx } from "./head/sfx";

type Words = Pick<typeof degree, "ai" | "cs" | "semester" | "credits">;

/**
 * Eight semesters on one strip, both programmes side by side in each. Drag it, flick it, or tap a number.
 * A block is as tall as its credits.
 */
export function Semesters({ plan, words }: { plan: typeof semesters; words: Words }) {
  const say = useSay();
  const box = useRef<HTMLDivElement>(null);
  const strip = useRef<HTMLOListElement>(null);
  const rail = useRef<HTMLDivElement>(null);
  const go = useRef<(index: number) => void>(() => {});
  const [at, setAt] = useState(0);
  const last = plan.length - 1;

  useEffect(() => {
    const frame = box.current!;
    const line = strip.current!;
    const slides = [...line.children] as HTMLElement[];
    const still = window.matchMedia(REDUCED).matches;
    let index = 0;
    let width = 1;
    /** Wide screens show more than one semester, so the strip ends before the last one reaches the left edge. */
    let end = last;
    const spring = springs({ x: [0, feels.snap], thumb: [0, feels.snap] }, ({ x, thumb }) => {
      line.style.transform = `translate3d(${(-x * width).toFixed(2)}px, 0, 0)`;
      rail.current!.style.setProperty("--thumb", thumb.toFixed(4));
      slides.forEach((slide, i) => slide.style.setProperty("--off", Math.max(-1.5, Math.min(1.5, i - x)).toFixed(3)));
    });
    const place = (x: number, speed = 0) => {
      const goal = Math.min(x, end);
      if (still) spring.set({ x: goal, thumb: x });
      else spring.to({ x: goal, thumb: x }, speed ? { x: speed } : undefined);
    };
    const pick = (next: number, speed = 0) => {
      const goal = Math.max(0, Math.min(last, next));
      if (goal !== index) {
        index = goal;
        setAt(goal);
        tick();
        sfx.tick(goal / last);
      }
      place(goal, speed);
    };
    go.current = pick;
    const measure = () => {
      width = slides[1]!.offsetLeft - slides[0]!.offsetLeft;
      const style = getComputedStyle(frame);
      const inner = frame.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight);
      end = Math.max(0, (line.scrollWidth - inner) / width);
      spring.set({ x: Math.min(index, end), thumb: index });
    };
    const watch = new ResizeObserver(measure);
    watch.observe(frame);

    let held: { id: number; x: number; y: number; from: number; on: boolean; flick: Flick } | null = null;
    const down = (e: PointerEvent) => {
      if (!e.isPrimary || e.button) return;
      held = { id: e.pointerId, x: e.clientX, y: e.clientY, from: spring.all.x.x, on: false, flick: new Flick() };
      held.flick.add(e);
    };
    const move = (e: PointerEvent) => {
      if (!held || e.pointerId !== held.id) return;
      held.flick.add(e);
      const dx = e.clientX - held.x;
      if (!held.on) {
        if (Math.abs(dx) < 6 || Math.abs(dx) < Math.abs(e.clientY - held.y)) return;
        held.on = true;
        held.x = e.clientX;
        held.from = spring.all.x.x;
        frame.setPointerCapture(e.pointerId);
        frame.dataset.held = "";
        return;
      }
      const want = held.from - dx / width;
      const x = want < 0 ? rubber(want, 0.5) : want > end ? end + rubber(want - end, 0.5) : want;
      spring.stop();
      spring.set({ x, thumb: Math.max(0, Math.min(last, x)) });
    };
    const up = (e: PointerEvent) => {
      if (!held || e.pointerId !== held.id) return;
      const { on, flick } = held;
      held = null;
      delete frame.dataset.held;
      if (!on) return;
      const speed = -flick.speed(e.timeStamp).x / width;
      const x = spring.all.x.x;
      const goal = Math.round(x + Math.max(-2.4, Math.min(2.4, project(speed, 0.996))));
      // A flick always moves at least one on.
      pick(Math.abs(speed) > 0.7 && goal === Math.round(x) && Math.sign(goal - x) !== Math.sign(speed) ? goal + Math.sign(speed) : Math.min(goal, Math.ceil(end)), speed);
    };
    frame.addEventListener("pointerdown", down);
    frame.addEventListener("pointermove", move);
    frame.addEventListener("pointerup", up);
    frame.addEventListener("pointercancel", up);
    return () => {
      spring.stop();
      watch.disconnect();
      frame.removeEventListener("pointerdown", down);
      frame.removeEventListener("pointermove", move);
      frame.removeEventListener("pointerup", up);
      frame.removeEventListener("pointercancel", up);
    };
  }, [last]);

  return (
    <div className="terms">
      <div ref={rail} className="terms-rail" role="group" aria-label={say(words.semester)} style={{ "--count": plan.length } as CSSProperties}>
        {plan.map((_, i) => (
          <button key={i} type="button" aria-pressed={i === at} aria-label={`${say(words.semester)} ${i + 1}`} onClick={() => go.current(i)}>
            {i + 1}
          </button>
        ))}
      </div>
      <div ref={box} className="terms-box">
        <ol ref={strip}>
          {plan.map((term, i) => (
            <li key={i}>
              <h3>
                <T v={words.semester} /> <span>{i + 1}</span>
              </h3>
              <div className="terms-pair">
                {(["ai", "cs"] as const).map((side) => (
                  <section key={side}>
                    <h4>
                      <T v={words[side]} />
                      <span>
                        {term[side].reduce((all, c) => all + c.credits, 0)} <T v={words.credits} />
                      </span>
                    </h4>
                    <ul>
                      {term[side].map((c) => (
                        <li key={c.name.en} data-ai={c.ai || undefined} data-free={c.free || undefined} style={{ "--credits": c.credits } as CSSProperties}>
                          <T v={c.name} />
                          <b>{c.credits}</b>
                        </li>
                      ))}
                    </ul>
                  </section>
                ))}
              </div>
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}
