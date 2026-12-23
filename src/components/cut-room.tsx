"use client";

import Image from "next/image";
import { useEffect, useRef, useState, type PointerEvent, type ReactNode } from "react";
import type { edit } from "@/content/edit";
import { REDUCED, useMedia } from "@/lib/use-media";
import { PlayIcon } from "./play-icon";

/** An edit you can scrub. The strip shows the track’s real loudness, and the picture kicks when the drum does. */
export function CutRoom({ media, strip, length, peaks, beats, children }: typeof edit & { children: ReactNode }) {
  const video = useRef<HTMLVideoElement>(null);
  const picture = useRef<HTMLDivElement>(null);
  const rail = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);
  const [wanted, setWanted] = useState<boolean | null>(null);
  const [scrubbing, setScrubbing] = useState(false);
  const reduced = useMedia(REDUCED);
  const playing = wanted ?? !reduced;
  const running = visible && playing && !scrubbing;

  useEffect(() => {
    const io = new IntersectionObserver(([entry]) => setVisible(entry?.isIntersecting ?? false), { threshold: 0.3 });
    io.observe(picture.current!);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    const clip = video.current!;
    if (!running) clip.pause();
    else {
      const start = () => void clip.play().catch(() => {});
      start();
      window.addEventListener("pointerup", start, { once: true });
    }
    if (!visible) return;
    let raf = 0;
    let beat = -1;
    const tick = () => {
      const now = clip.currentTime;
      rail.current!.style.setProperty("--at", String(now / length));
      const passed = beats.findLastIndex((at) => at <= now);
      if (passed !== beat) {
        if (passed > beat && !reduced) {
          picture.current!.animate([{ transform: "scale(1.03)" }, { transform: "none" }], { duration: 260, easing: "cubic-bezier(.22,1,.36,1)" });
          rail.current!.querySelector(`[data-beat="${passed}"]`)?.animate([{ transform: "scale(3)" }, { transform: "none" }], 320);
        }
        beat = passed;
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [running, visible, reduced, beats, length]);

  function scrub(event: PointerEvent<HTMLDivElement>) {
    const box = event.currentTarget.getBoundingClientRect();
    const at = Math.min(1, Math.max(0, (event.clientX - box.left) / box.width));
    video.current!.currentTime = at * (length - 0.05);
  }
  const nudge = (seconds: number) => {
    const clip = video.current!;
    clip.currentTime = Math.min(length - 0.05, Math.max(0, clip.currentTime + seconds));
  };

  return (
    <div className="cut">
      <div>{children}</div>
      <div ref={picture} className="cut-picture">
        <Image src={media.poster} alt={media.alt} fill sizes="(max-width: 760px) 78vw, 340px" className="object-cover" />
        <video
          ref={video}
          src={media.video}
          poster={media.poster}
          muted
          loop
          playsInline
          preload="metadata"
          {...{ "webkit-playsinline": "" }}
          aria-hidden="true"
          className="absolute inset-0 h-full w-full object-cover"
        />
      </div>
      <div className="cut-desk">
        <div
          ref={rail}
          className="cut-rail"
          role="slider"
          tabIndex={0}
          aria-label="Position in the edit"
          aria-valuemin={0}
          aria-valuemax={Math.round(length)}
          aria-valuenow={0}
          aria-valuetext="Drag, or use the arrow keys"
          onPointerDown={(event) => {
            event.currentTarget.setPointerCapture(event.pointerId);
            setScrubbing(true);
            scrub(event);
          }}
          onPointerMove={(event) => scrubbing && scrub(event)}
          onPointerUp={() => setScrubbing(false)}
          onPointerCancel={() => setScrubbing(false)}
          onKeyDown={(event) => {
            const step = { ArrowRight: 0.5, ArrowLeft: -0.5, ArrowUp: 0.5, ArrowDown: -0.5 }[event.key];
            if (!step) return;
            event.preventDefault();
            nudge(step);
          }}
        >
          <span className="cut-beats" aria-hidden="true">
            {beats.map((at, i) => (
              <i key={at} data-beat={i} style={{ left: `${(at / length) * 100}%` }} />
            ))}
          </span>
          <span className="cut-film" style={{ backgroundImage: `url(${strip})` }} aria-hidden="true" />
          <svg className="cut-wave" viewBox={`0 0 ${peaks.length} 100`} preserveAspectRatio="none" aria-hidden="true">
            <path d={peaks.map((peak, i) => `M${i + 0.5} ${50 - peak / 2}V${50 + peak / 2}`).join("")} />
          </svg>
          <span className="cut-head" aria-hidden="true">
            <i />
          </span>
        </div>
        <button type="button" className="btn btn-line" onClick={() => setWanted(!playing)}>
          <PlayIcon playing={playing} />
          {playing ? "Pause" : "Play"}
        </button>
      </div>
    </div>
  );
}
