"use client";

import Link from "next/link";
import { useState, type CSSProperties } from "react";
import type { Language, Tool } from "@/content/schema";
import { LanguageList } from "./language-list";
import { ToolIcon } from "./tool-icon";

const filters = [
  { id: "all", label: "All" },
  { id: "motion", label: "Motion and 3D" },
  { id: "engineering", label: "Engineering" },
  { id: "languages", label: "Languages" },
] as const;

type Filter = (typeof filters)[number]["id"];

/** Filtering racks focus: nothing moves, the rest just goes soft. */
export function Kit({ tools, languages }: { tools: Tool[]; languages: Language[] }) {
  const [filter, setFilter] = useState<Filter>("all");
  const [activeId, setActiveId] = useState<Tool["id"] | null>(null);
  const active = tools.find((tool) => tool.id === activeId);

  return (
    <div>
      <div>
        <div className="kit-finder finder" style={{ "--tint": active?.tint } as CSSProperties} aria-hidden="true">
          <div key={activeId ?? "none"} className="kit-readout">
            {active ? <ToolIcon id={active.id} className="kit-readout-icon" /> : null}
            <p className="display kit-readout-name">{active?.name ?? "Pick a mark"}</p>
          </div>
          <p className="kit-readout-note">{active?.note ?? "It’ll tell you what it was for."}</p>
        </div>

        <div role="group" aria-label="Focus on" className="mt-8 flex flex-wrap gap-2">
          {filters.map(({ id, label }) => (
            <button key={id} type="button" className="kit-filter" aria-pressed={filter === id} onClick={() => setFilter(id)}>
              {label}
            </button>
          ))}
        </div>

        <ul className="kit-grid" aria-label="Apps and tools">
          {tools.map((tool) => (
            <li key={tool.id} data-soft={(filter !== "all" && filter !== tool.group) || undefined}>
              <button
                type="button"
                className="kit-mark"
                style={{ "--tint": tool.tint } as CSSProperties}
                aria-pressed={tool.id === activeId}
                onPointerEnter={(event) => event.pointerType === "mouse" && setActiveId(tool.id)}
                onFocus={() => setActiveId(tool.id)}
                onClick={() => setActiveId(tool.id)}
              >
                <ToolIcon id={tool.id} className="kit-icon" />
                <span>{tool.name}</span>
                <span className="sr-only">. {tool.note}</span>
              </button>
            </li>
          ))}
          <li>
            <Link href="/uses" className="kit-mark text-butter">
              <svg viewBox="0 0 24 24" className="kit-icon" fill="none" stroke="currentColor" strokeWidth="2.4" aria-hidden="true">
                <path d="M5 19 19 5M8 5h11v11" />
              </svg>
              <span>Why these</span>
            </Link>
          </li>
        </ul>
      </div>

      <div className="kit-languages" data-soft={(filter !== "all" && filter !== "languages") || undefined}>
        <LanguageList languages={languages} />
      </div>
    </div>
  );
}
