"use client";

import Image from "next/image";
import type { Both } from "@/content/both";
import { T, useSay } from "./site";

type Shape = { width: number; height: number };

/** A photo or a screenshot, whole, at its own proportions. */
export function Photo({ src, width, height, alt, caption, sizes = "(max-width: 760px) 100vw, 60vw", first }: Shape & { src: string; alt: Both; caption?: Both; sizes?: string; first?: boolean }) {
  const say = useSay();
  return (
    <figure className="media">
      <Image src={src} width={width} height={height} alt={say(alt)} sizes={sizes} preload={first} />
      {caption ? (
        <figcaption>
          <T v={caption} />
        </figcaption>
      ) : null}
    </figure>
  );
}

export const Play = () => (
  <svg viewBox="0 0 16 16" width="14" height="14" fill="currentColor" aria-hidden="true">
    <path d="M3 1.8v12.4a.8.8 0 0 0 1.2.7l10-6.2a.8.8 0 0 0 0-1.4l-10-6.2a.8.8 0 0 0-1.2.7Z" />
  </svg>
);

export const Pause = () => (
  <svg viewBox="0 0 16 16" width="14" height="14" fill="currentColor" aria-hidden="true">
    <path d="M3.6 1.5h1.8a.9.9 0 0 1 .9.9v11.2a.9.9 0 0 1-.9.9H3.6a.9.9 0 0 1-.9-.9V2.4a.9.9 0 0 1 .9-.9Zm7 0h1.8a.9.9 0 0 1 .9.9v11.2a.9.9 0 0 1-.9.9h-1.8a.9.9 0 0 1-.9-.9V2.4a.9.9 0 0 1 .9-.9Z" />
  </svg>
);

export const Arrow = ({ to = "right" }: { to?: "left" | "right" | "down" }) => (
  <svg viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d={{ left: "M13 8H3m4-4L3 8l4 4", right: "M3 8h10M9 4l4 4-4 4", down: "M8 3v10m-4-4 4 4 4-4" }[to]} />
  </svg>
);
