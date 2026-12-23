"use client";

import { useState, type CSSProperties } from "react";
import type { degree } from "@/content/degree";

/** 144 credits as one bar. Each part opens the courses inside it. */
export function Credits({ credits }: Pick<typeof degree, "credits">) {
  const [active, setActive] = useState(credits[0]!.id);
  const part = credits.find((item) => item.id === active)!;
  return (
    <div>
      <div role="group" aria-label="144 credits" className="credits">
        {credits.map((item) => (
          <button
            key={item.id}
            type="button"
            aria-pressed={item.id === active}
            style={{ "--weight": item.weight } as CSSProperties}
            onClick={() => setActive(item.id)}
          >
            <span className="t-2">{item.amount}</span> <span className="t-small">{item.label}</span>
          </button>
        ))}
      </div>
      <div className="credits-open" aria-live="polite">
        <p className="t-lead max-w-[36ch]">{part.text}</p>
        {part.items.length > 0 ? (
          <ul key={part.id}>
            {part.items.map((item, i) => (
              <li key={item} style={{ "--i": i } as CSSProperties}>
                {item}
              </li>
            ))}
          </ul>
        ) : null}
      </div>
    </div>
  );
}
