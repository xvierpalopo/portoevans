"use client";

import { useState } from "react";
import { T } from "@/components/site";
import type { skillsDemo } from "@/content/demos";
import type { skills } from "@/content/work";

/** Give it a job and see which of the six picks it up. */
export function Skills({ words, skills: list }: { words: typeof skillsDemo; skills: typeof skills }) {
  const [at, setAt] = useState(0);
  const now = list[at]!;
  return (
    <div className="demo skills">
      <div>
        <h3 className="h3">
          <T v={words.ask} />
        </h3>
        <ul>
          {list.map((item, i) => (
            <li key={item.name}>
              <button type="button" className="btn btn-line" aria-pressed={i === at} onClick={() => setAt(i)}>
                <T v={item.task} />
              </button>
            </li>
          ))}
        </ul>
      </div>
      <div aria-live="polite">
        <p>
          <T v={words.runs} />
        </p>
        <p className="h2">{now.name}</p>
        <p className="lead">
          <T v={now.does} />
        </p>
      </div>
    </div>
  );
}
