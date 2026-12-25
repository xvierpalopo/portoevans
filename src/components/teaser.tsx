"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import type { Both } from "@/content/both";
import type { Recording } from "@/content/recordings";
import { PHONE, REDUCED, useMedia } from "@/lib/use-media";
import { Block } from "./lit";
import { useSay, useSite } from "./site";

type Props = {
  film: Recording;
  /** What it shows, for someone who can’t see it. */
  alt: Both;
  tilt?: number;
  className?: string;
};

/** A silent recording that loops while it is on screen. A tap holds it still. */
export function Teaser({ film, alt, tilt, className }: Props) {
  const say = useSay();
  const { words } = useSite();
  const phone = useMedia(PHONE);
  const reduced = useMedia(REDUCED);
  const box = useRef<HTMLButtonElement>(null);
  const player = useRef<HTMLVideoElement>(null);
  const [near, setNear] = useState(false);
  const [stopped, setStopped] = useState(false);
  const [live, setLive] = useState(false);
  const { video, poster } = phone ? film.tall : film.wide;
  const halted = stopped !== reduced;

  useEffect(() => {
    const io = new IntersectionObserver(([entry]) => entry?.isIntersecting && setNear(true), { rootMargin: "600px" });
    io.observe(box.current!);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    const el = player.current;
    if (!el) return;
    if (halted) return el.pause();
    const io = new IntersectionObserver(([entry]) => (entry?.isIntersecting ? void el.play().catch(() => {}) : el.pause()), { threshold: 0.2 });
    io.observe(el);
    return () => io.disconnect();
  }, [near, halted, video]);

  return (
    <figure className={`teaser ${className ?? ""}`}>
      <Block tilt={tilt} data-screen>
        <button
          ref={box}
          type="button"
          className="teaser-play"
          style={{ "--ratio": "16 / 9", "--ratio-tall": film.tall.video === film.wide.video ? "16 / 9" : "4 / 5" } as CSSProperties}
          aria-label={`${say(halted ? words.play : words.pause)}: ${say(alt)}`}
          onClick={() => setStopped(!stopped)}
        >
          <picture>
            <source media={PHONE} srcSet={film.tall.poster} />
            {/* A plain img, because next/image has no art direction. */}
            <img src={film.wide.poster} alt="" loading="lazy" decoding="async" />
          </picture>
          {near ? (
            <video
              key={video}
              ref={player}
              src={video}
              poster={poster}
              muted
              loop
              playsInline
              preload="metadata"
              data-live={live || undefined}
              onPlaying={() => setLive(true)}
            />
          ) : null}
        </button>
      </Block>
    </figure>
  );
}
