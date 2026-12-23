import type { Tool } from "@/content/schema";

/** One symbol from the local sprite, drawn in the current text colour. */
export function ToolIcon({ id, className = "" }: { id: Tool["id"]; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden="true">
      <use href={`/assets/icons/tools.svg#${id}`} />
    </svg>
  );
}
