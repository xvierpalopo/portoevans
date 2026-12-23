"use client";

import Image from "next/image";
import { useState } from "react";
import { T, useSay } from "@/components/site";
import type { toolmate } from "@/content/demos";

/** Four real screens. Tap the phone, or a step, to move on. */
export function Steps({ words }: { words: typeof toolmate }) {
  const say = useSay();
  const [at, setAt] = useState(0);
  const { steps } = words;
  return (
    <div className="demo">
      <div className="steps">
        <button type="button" className="steps-phone" aria-label={`${say(words.next)}: ${say(steps[at]!.alt)}`} onClick={() => setAt((at + 1) % steps.length)}>
          {steps.map((step, i) => (
            <Image key={step.src} src={step.src} alt="" width={420} height={909} sizes="300px" data-on={i === at || undefined} />
          ))}
        </button>
        <ol className="steps-list">
          {steps.map((step, i) => (
            <li key={step.src}>
              <button type="button" aria-pressed={i === at} onClick={() => setAt(i)}>
                <strong>
                  <T v={step.title} />
                </strong>
                <span>
                  <T v={step.text} />
                </span>
              </button>
            </li>
          ))}
        </ol>
      </div>
      <p className="note">
        <T v={words.note} />
      </p>
    </div>
  );
}
