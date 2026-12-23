"use client";

import Image from "next/image";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import type { Both } from "@/content/both";
import { PHONE, REDUCED, useMedia } from "@/lib/use-media";
import { embedUrl, whenPlaying } from "@/lib/youtube";
import { T, useSay, useSite } from "./site";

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

type ClipProps = Shape & {
  video: string;
  poster: string;
  /** The phone version, 9:16. */
  tall?: { video: string; poster: string };
  alt: Both;
  caption?: Both;
  /** Made in Google Flow. The caption says so. */
  made?: boolean;
};

/** A silent loop. It plays while it is on screen, and a tap pauses it. */
export function Clip({ video, poster, tall, width, height, alt, caption, made }: ClipProps) {
  const say = useSay();
  const { words } = useSite();
  const player = useRef<HTMLVideoElement>(null);
  const reduced = useMedia(REDUCED);
  const phone = useMedia(PHONE);
  const [stopped, setStopped] = useState(false);
  const [near, setNear] = useState(false);
  const box = useRef<HTMLButtonElement>(null);
  const use = phone && tall ? tall : { video, poster };
  const halted = stopped !== reduced;

  useEffect(() => {
    const io = new IntersectionObserver(([entry]) => entry?.isIntersecting && setNear(true), { rootMargin: "400px" });
    io.observe(box.current!);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    const el = player.current;
    if (!el) return;
    if (halted) return el.pause();
    const io = new IntersectionObserver(([entry]) => (entry?.isIntersecting ? void el.play().catch(() => {}) : el.pause()), { threshold: 0.25 });
    io.observe(el);
    return () => io.disconnect();
  }, [near, halted, use.video]);

  return (
    <figure className="media">
      <button
        ref={box}
        type="button"
        className="clip"
        data-tall={tall ? "" : undefined}
        style={{ "--ratio": `${width} / ${height}` } as CSSProperties}
        aria-label={`${say(halted ? words.play : words.pause)}: ${say(alt)}`}
        onClick={() => setStopped(!stopped)}
      >
        <picture>
          {tall ? <source media={PHONE} srcSet={tall.poster} /> : null}
          {/* A plain img, because next/image has no art direction. */}
          <img src={poster} alt="" loading="lazy" decoding="async" />
        </picture>
        {near ? <video key={use.video} ref={player} src={use.video} poster={use.poster} muted loop playsInline preload="metadata" /> : null}
      </button>
      {caption || made ? (
        <figcaption>
          {caption ? <T v={caption} /> : null}
          {caption && made ? ". " : null}
          {made ? <T v={words.made} /> : null}
        </figcaption>
      ) : null}
    </figure>
  );
}

/** One film from YouTube. The still is ours, the player loads after a tap. */
export function Film({ video, still, title, label, at = 0 }: { video: string; still: string; title: Both; label: Both; at?: number }) {
  const say = useSay();
  const [take, setTake] = useState(false);
  const [moving, setMoving] = useState(false);
  return (
    <div className="screen" data-moving={moving || undefined}>
      <Image src={still} alt="" fill sizes="(max-width: 760px) 100vw, 90vw" />
      {take ? (
        <iframe
          src={embedUrl(video, at)}
          title={say(title)}
          onLoad={(event) => whenPlaying(event.currentTarget, () => setMoving(true))}
          allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
          referrerPolicy="strict-origin-when-cross-origin"
          allowFullScreen
        />
      ) : (
        <button type="button" className="screen-play" onClick={() => setTake(true)}>
          <span className="btn">
            <Play />
            <T v={label} />
          </span>
        </button>
      )}
    </div>
  );
}

export const Play = () => (
  <svg viewBox="0 0 16 16" width="14" height="14" fill="currentColor" aria-hidden="true">
    <path d="M3 1.8v12.4a.8.8 0 0 0 1.2.7l10-6.2a.8.8 0 0 0 0-1.4l-10-6.2a.8.8 0 0 0-1.2.7Z" />
  </svg>
);

export const Arrow = ({ to = "right" }: { to?: "left" | "right" | "down" }) => (
  <svg viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d={{ left: "M13 8H3m4-4L3 8l4 4", right: "M3 8h10M9 4l4 4-4 4", down: "M8 3v10m-4-4 4 4 4-4" }[to]} />
  </svg>
);
