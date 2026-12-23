"use client";

import { useState } from "react";
import type { degree } from "@/content/degree";

const views = [
  { id: "usual", label: "Computer science" },
  { id: "here", label: "AI at UI" },
] as const;

/** Side by side where there is room. On a phone, one switch flips every row. */
export function Compare({ changes }: Pick<typeof degree, "changes">) {
  const [view, setView] = useState<"usual" | "here">("here");
  return (
    <div className="compare" data-view={view}>
      <div role="group" aria-label="Show" className="compare-switch">
        {views.map(({ id, label }) => (
          <button key={id} type="button" aria-pressed={view === id} onClick={() => setView(id)}>
            {label}
          </button>
        ))}
      </div>
      <div className="compare-head t-small quiet" aria-hidden="true">
        <span>Course</span>
        <span>In a typical computer science degree</span>
        <span>In the AI degree at UI</span>
      </div>
      <dl>
        {changes.map((row) => (
          <div key={row.course} className="compare-row">
            <dt>
              <span className="t-3 font-semibold">{row.course}</span> <span className="t-small quiet">{row.when}</span>
            </dt>
            <dd data-side="usual">
              <span className="sr-only">Typical computer science degree: </span>
              {row.usual}
            </dd>
            <dd data-side="here">
              <span className="sr-only">AI degree at UI: </span>
              {row.here}
            </dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
