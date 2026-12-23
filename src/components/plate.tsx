"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import type { Media } from "@/content/schema";

type Props = { media: Media; sizes: string; priority?: boolean; className?: string; ratio?: string };

/** Poster first, then a muted loop that only plays while it is on screen. */
export function Plate({ media, sizes, priority = false, className = "", ratio = "1144 / 720" }: Props) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(false);
  const [held, setHeld] = useState(false);

  useEffect(() => {
    const video = videoRef.current;
    if (!video || held || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) video.play().catch(() => {});
        else video.pause();
      },
      { threshold: 0.25 },
    );
    io.observe(video);
    return () => io.disconnect();
  }, [held]);

  const toggle = () => {
    const video = videoRef.current!;
    if (video.paused) {
      setHeld(false);
      video.play().catch(() => {});
    } else {
      setHeld(true);
      video.pause();
    }
  };

  return (
    <div className={`on-backdrop relative overflow-hidden rounded-frame ${className}`} style={{ aspectRatio: ratio }}>
      <Image src={media.poster} alt={media.alt} fill sizes={sizes} preload={priority} className="object-cover" />
      {media.video ? (
        <>
          <video
            ref={videoRef}
            src={media.video}
            muted
            loop
            playsInline
            preload="none"
            {...{ "webkit-playsinline": "" }}
            aria-hidden="true"
            onPlaying={() => setPlaying(true)}
            onPause={() => setPlaying(false)}
            className="absolute inset-0 h-full w-full object-cover"
          />
          <button
            type="button"
            onClick={toggle}
            aria-label={playing ? "Pause clip" : "Play clip"}
            className="absolute right-3 bottom-3 grid size-11 place-items-center rounded-frame bg-deep/75 text-paper"
          >
            <svg viewBox="0 0 16 16" className="size-4 fill-current" aria-hidden="true">
              {playing ? <path d="M3 2h3.5v12H3zM9.500 2H13v12H9.500z" /> : <path d="M4 2l10 6-10 6z" />}
            </svg>
          </button>
        </>
      ) : null}
    </div>
  );
}
