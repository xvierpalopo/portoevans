"use client";

import { useEffect, useRef, useState } from "react";
import { REDUCED, useMedia } from "@/lib/use-media";

type Props = {
  src: string;
  poster: string;
  /** Leave it out to play whenever the clip is on screen. */
  play?: boolean;
  onPlayingChange?: (playing: boolean) => void;
};

/**
 * A muted clip that sits on top of its own poster image. The element is only
 * created close to the screen, so a phone never holds eight videos at once.
 */
export function Loop({ src, poster, play = true, onPlayingChange }: Props) {
  const anchor = useRef<HTMLSpanElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const [near, setNear] = useState(false);
  const [visible, setVisible] = useState(false);
  const reduced = useMedia(REDUCED);

  useEffect(() => {
    const el = anchor.current!;
    const close = new IntersectionObserver(([entry]) => entry?.isIntersecting && setNear(true), { rootMargin: "300px" });
    const seen = new IntersectionObserver(([entry]) => setVisible(entry?.isIntersecting ?? false), { threshold: 0.35 });
    close.observe(el);
    seen.observe(el);
    return () => {
      close.disconnect();
      seen.disconnect();
    };
  }, []);

  const run = near && visible && play && !reduced;
  useEffect(() => {
    const el = video.current;
    if (!el) return;
    if (!run) return el.pause();
    const start = () => void el.play().catch(() => {});
    start();
    // Low Power Mode refuses autoplay until the page has been touched.
    window.addEventListener("pointerup", start, { once: true });
    return () => window.removeEventListener("pointerup", start);
  }, [run]);

  return (
    <span ref={anchor} className="absolute inset-0" aria-hidden="true">
      {near ? (
        <video
          ref={video}
          src={src}
          poster={poster}
          muted
          loop
          playsInline
          preload="metadata"
          {...{ "webkit-playsinline": "" }}
          onPlaying={() => onPlayingChange?.(true)}
          onPause={() => onPlayingChange?.(false)}
          className="h-full w-full object-cover"
        />
      ) : null}
    </span>
  );
}
