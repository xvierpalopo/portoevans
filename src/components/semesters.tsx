"use client";

import { useRef, useState, type CSSProperties, type PointerEvent } from "react";
import type { degree, semesters } from "@/content/degree";
import { Flick } from "@/lib/spring";
import { tick } from "@/lib/use-media";
import { T, useSay } from "./site";
import { sfx } from "./head/sfx";

type Words = Pick<typeof degree, "ai" | "cs" | "semester" | "credits">;

/** One semester at a time, both programmes side by side on one floor. A block is as tall as its credits, and it lands like it. */
export function Semesters({ plan, words }: { plan: typeof semesters; words: Words }) {
  const say = useSay();
  const [at, setAt] = useState(0);
  /** Which way the last change went. Nothing falls before someone has picked a semester. */
  const [way, setWay] = useState<1 | -1 | 0>(0);
  const swipe = useRef<{ x: number; flick: Flick } | null>(null);
  const now = plan[at]!;
  const go = (next: number) => {
    if (next === at || next < 0 || next >= plan.length) return;
    setWay(next > at ? 1 : -1);
    setAt(next);
    tick();
    sfx.tick(next / (plan.length - 1));
  };
  const lift = (event: PointerEvent) => {
    const from = swipe.current;
    swipe.current = null;
    if (!from) return;
    from.flick.add(event);
    const far = event.clientX - from.x;
    const fast = from.flick.speed(event.timeStamp).x;
    if (Math.abs(far) > 60 || (Math.abs(far) > 24 && Math.abs(fast) > 420)) go(at + (far < 0 ? 1 : -1));
  };

  return (
    <div className="plan">
      <div role="group" aria-label={say(words.semester)} className="plan-pick" style={{ "--at": at } as CSSProperties}>
        {plan.map((_, i) => (
          <button key={i} type="button" aria-pressed={i === at} aria-label={`${say(words.semester)} ${i + 1}`} onClick={() => go(i)}>
            {i + 1}
          </button>
        ))}
      </div>
      <div
        className="plan-sides"
        aria-live="polite"
        onPointerDown={(event) => {
          swipe.current = { x: event.clientX, flick: new Flick() };
          swipe.current.flick.add(event);
        }}
        onPointerMove={(event) => swipe.current?.flick.add(event)}
        onPointerUp={lift}
        onPointerCancel={() => (swipe.current = null)}
      >
        {(["ai", "cs"] as const).map((side) => (
          <div key={side}>
            <h3 className="h3">
              <T v={words[side]} />
            </h3>
            <p>
              <T v={words.semester} /> {at + 1}, {now[side].reduce((sum, c) => sum + c.credits, 0)} <T v={words.credits} />
            </p>
            <ul key={at} data-way={way || undefined} style={{ "--way": way } as CSSProperties}>
              {now[side].map((c, i) => (
                <li key={c.name.en} data-ai={c.ai || undefined} data-free={c.free || undefined} style={{ "--credits": c.credits, "--turn": now[side].length - 1 - i } as CSSProperties}>
                  <T v={c.name} />
                  <b>{c.credits}</b>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </div>
  );
}
