"use client";

import Image from "next/image";
import Link from "next/link";
import type { PointerEvent, FocusEvent } from "react";
import type { Media } from "@/content/schema";

type Item = { slug: string; title: string; tagline: string; media: Media };

const clip = (event: PointerEvent<HTMLElement> | FocusEvent<HTMLElement>) => event.currentTarget.querySelector("video");

function play(event: PointerEvent<HTMLElement> | FocusEvent<HTMLElement>) {
  if (!window.matchMedia("(hover: hover) and (prefers-reduced-motion: no-preference)").matches) return;
  clip(event)?.play().catch(() => {});
}

/** Point at a row and the lens pulls focus to it: its clip opens and plays, the other rows go soft. */
export function ProjectIndex({ items }: { items: Item[] }) {
  return (
    <ul className="index mt-5 border-t border-deep/25">
      {items.map(({ slug, title, tagline, media }) => (
        <li key={slug} className="border-b border-deep/25">
          <Link
            href={`/work/${slug}`}
            className="row"
            onPointerEnter={play}
            onFocus={play}
            onPointerLeave={(event) => clip(event)?.pause()}
            onBlur={(event) => clip(event)?.pause()}
          >
            <span className="display text-[clamp(1.5rem,2.6vw,2.4rem)]">{title}</span>
            <span className="max-w-[33ch] leading-snug">{tagline}</span>
            <span className="row-thumb">
              <span className="row-lens">
                <Image src={media.poster} alt="" fill sizes="(max-width: 760px) 96px, 384px" className="object-cover" />
                {media.video ? (
                  <video
                    src={media.video}
                    muted
                    loop
                    playsInline
                    preload="none"
                    aria-hidden="true"
                    onPlaying={(event) => event.currentTarget.toggleAttribute("data-live", true)}
                    className="row-clip"
                  />
                ) : null}
                <span className="finder row-finder" />
              </span>
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
