"use client";

import { useState, type CSSProperties } from "react";
import type { degree, semesters } from "@/content/degree";
import { T, useSay } from "./site";

type Words = Pick<typeof degree, "ai" | "cs" | "semester" | "credits">;

/** One semester at a time, both programmes side by side. A block is as tall as its credits. */
export function Semesters({ plan, words }: { plan: typeof semesters; words: Words }) {
  const say = useSay();
  const [at, setAt] = useState(0);
  const now = plan[at]!;
  return (
    <div className="plan">
      <div role="group" aria-label={say(words.semester)} className="plan-pick">
        {plan.map((_, i) => (
          <button key={i} type="button" aria-pressed={i === at} aria-label={`${say(words.semester)} ${i + 1}`} onClick={() => setAt(i)}>
            {i + 1}
          </button>
        ))}
      </div>
      <div className="plan-sides" aria-live="polite">
        {(["ai", "cs"] as const).map((side) => (
          <div key={side}>
            <h3 className="h3">
              <T v={words[side]} />
            </h3>
            <p>
              <T v={words.semester} /> {at + 1}, {now[side].reduce((sum, c) => sum + c.credits, 0)} <T v={words.credits} />
            </p>
            <ul>
              {now[side].map((c) => (
                <li key={c.name.en} data-ai={c.ai || undefined} data-free={c.free || undefined} style={{ "--credits": c.credits } as CSSProperties}>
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
