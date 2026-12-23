"use client";

import { useEffect, useRef, useState } from "react";
import { PHONE, REDUCED, useMedia } from "@/lib/use-media";

type Props = {
  src: string;
  /** A lighter encode for phones. */
  small?: string;
  poster: string;
  /** null plays on its own unless the visitor prefers less motion. true and false are their choice. */
  play?: boolean | null;
  onPlayingChange?: (playing: boolean) => void;
};

/**
 * A muted clip that sits on top of its own poster image. The element is only
 * created close to the screen, so a phone never holds eight videos at once.
 */
export function Loop({ src, small, poster, play = null, onPlayingChange }: Props) {
  const anchor = useRef<HTMLSpanElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const [near, setNear] = useState(false);
  const [visible, setVisible] = useState(false);
  const reduced = useMedia(REDUCED);

  useEffect(() => {
    const el = anchor.current!;
    const close = new IntersectionObserver(([entry]) => entry?.isIntersecting && setNear(true), { rootMargin: "300px" });
    const seen = new IntersectionObserver(([entry]) => setVisible(entry?.isIntersecting ?? false), { threshold: 0.25 });
    close.observe(el);
    seen.observe(el);
    return () => {
      close.disconnect();
      seen.disconnect();
    };
  }, []);

  const run = near && visible && (play ?? !reduced);
  useEffect(() => {
    const el = video.current;
    if (!el) return;
    if (!run) return el.pause();
    const start = () => void el.play().catch(() => {});
    start();
    // Low Power Mode refuses autoplay until the page has been touched.
    window.addEventListener("pointerup", start, { once: true });
    // A clip that has its data and still stands still gets loaded again. One that is only waiting
    // for a slow connection must not be, because that would throw the download away.
    let last = -1;
    const watch = window.setInterval(() => {
      if (!el.paused && el.readyState >= HTMLMediaElement.HAVE_FUTURE_DATA && el.currentTime === last) {
        el.load();
        start();
      }
      last = el.currentTime;
    }, 4000);
    return () => {
      window.removeEventListener("pointerup", start);
      window.clearInterval(watch);
    };
  }, [run]);

  return (
    <span ref={anchor} className="absolute inset-0" aria-hidden="true">
      {near ? (
        <video
          ref={video}
          poster={poster}
          muted
          loop
          playsInline
          preload="metadata"
          {...{ "webkit-playsinline": "" }}
          onPlaying={() => onPlayingChange?.(true)}
          onPause={() => onPlayingChange?.(false)}
          className="h-full w-full object-cover"
        >
          {small ? <source src={small} media={PHONE} type="video/mp4" /> : null}
          <source src={src} type="video/mp4" />
        </video>
      ) : null}
    </span>
  );
}
