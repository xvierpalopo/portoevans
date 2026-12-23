"use client";

import Image from "next/image";
import Link from "next/link";
import { useRef, useState, ViewTransition } from "react";
import type { Media } from "@/content/schema";
import { Loop } from "./loop";

type Item = { slug: string; title: string; kind: string; tagline: string; media: Media };

/**
 * One list, one frame. A mouse or the keyboard previews a project beside the list, and a
 * click opens it. On touch the first tap opens the row, with the case study button inside.
 */
export function ProjectPicker({ items }: { items: Item[] }) {
  const [active, setActive] = useState(items[0]!.slug);
  const touch = useRef(false);
  const current = items.find((item) => item.slug === active)!;

  return (
    <div className="picker">
      <ul>
        {items.map(({ slug, title, kind, tagline, media }) => {
          const on = slug === active;
          return (
            <li key={slug} className="picker-row" data-active={on || undefined}>
              <Link
                href={`/work/${slug}`}
                className="picker-link"
                onPointerDown={(event) => (touch.current = event.pointerType !== "mouse")}
                onPointerEnter={(event) => event.pointerType === "mouse" && setActive(slug)}
                onFocus={() => !touch.current && setActive(slug)}
                onClick={(event) => {
                  if (!touch.current || on) return;
                  event.preventDefault();
                  setActive(slug);
                }}
              >
                <span className="t-2">{title}</span>
                <svg viewBox="0 0 24 24" className="picker-mark" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true">
                  {on ? <path d="M5 19 19 5M8 5h11v11" /> : <path d="M12 5v14M5 12h14" />}
                </svg>
              </Link>
              <div className="picker-body">
                <div>
                  <div className="picker-shot relative mb-4 aspect-[1144/720] overflow-hidden rounded-frame">
                    <Image src={media.poster} alt="" fill sizes="92vw" className="object-cover" />
                    {on && media.video ? <Loop src={media.video} poster={media.poster} /> : null}
                  </div>
                  <p className="max-w-[40ch] pb-1">{tagline}</p>
                  <p className="t-small quiet">{kind}</p>
                  <Link href={`/work/${slug}`} className="btn mt-4 mb-6" tabIndex={on ? undefined : -1}>
                    Read the case study<span className="sr-only">: {title}</span>
                  </Link>
                </div>
              </div>
            </li>
          );
        })}
      </ul>

      <div className="picker-stage">
        <div className="picker-frames bg-blue" aria-hidden="true">
          {items.map(({ slug, media }) => (
            <div key={slug} className="picker-frame" data-active={slug === active || undefined}>
              <ViewTransition name={`cover-${slug}`} share="morph" default="none">
                <span className="absolute inset-0">
                  <Image src={media.poster} alt="" fill sizes="(max-width: 899px) 1px, 54vw" className="object-cover" />
                  {media.video && slug === active ? <Loop src={media.video} poster={media.poster} /> : null}
                </span>
              </ViewTransition>
            </div>
          ))}
        </div>
        <p className="t-lead mt-5" aria-live="polite">
          {current.tagline} <span className="quiet">{current.kind}.</span>
        </p>
      </div>
    </div>
  );
}
