"use client";

import { useState, type CSSProperties } from "react";
import type { Tool } from "@/content/schema";
import { ToolIcon } from "./tool-icon";

const filters = [
  { id: "all", label: "Everything" },
  { id: "motion", label: "Film and 3D" },
  { id: "engineering", label: "Engineering" },
] as const;

type Filter = (typeof filters)[number]["id"];

/** Wide screens read the note in the panel. Phones open it inside the tile that was tapped. */
export function Kit({ tools }: { tools: Tool[] }) {
  const [filter, setFilter] = useState<Filter>("all");
  const [activeId, setActiveId] = useState(tools[0]!.id);
  const shown = filter === "all" ? tools : tools.filter((tool) => tool.group === filter);
  const active = shown.find((tool) => tool.id === activeId) ?? shown[0]!;

  return (
    <div>
      <div role="group" aria-label="Filter tools" className="chips mb-5">
        {filters.map(({ id, label }) => (
          <button key={id} type="button" className="chip" aria-pressed={filter === id} onClick={() => setFilter(id)}>
            {label}
          </button>
        ))}
      </div>
      <div className="kit">
        <div className="kit-readout on-ink" aria-live="polite">
          <ToolIcon id={active.id} className="text-butter" />
          <div>
            <p className="t-1">{active.name}</p>
            <p className="t-lead quiet mt-3 min-h-[3lh]">{active.note}</p>
          </div>
        </div>
        <ul className="kit-grid" aria-label="Tools">
          {shown.map((tool) => (
            <li key={tool.id} data-active={tool.id === active.id || undefined}>
              <button
                type="button"
                className="kit-tile"
                style={{ "--tint": tool.tint } as CSSProperties}
                aria-pressed={tool.id === active.id}
                onPointerEnter={(event) => event.pointerType === "mouse" && setActiveId(tool.id)}
                onFocus={() => setActiveId(tool.id)}
                onClick={() => setActiveId(tool.id)}
              >
                <ToolIcon id={tool.id} />
                <span>{tool.name}</span>
                <span className="kit-note">{tool.note}</span>
              </button>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
