"use client";

import Image from "next/image";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import type { Frame } from "@/content/schema";
import { REDUCED, useMedia } from "@/lib/use-media";
import { PlayIcon } from "./play-icon";

type Props = { frames: Frame[]; label: string; ratio: string; className?: string };

const STILL = 4.5;

/**
 * Phone stories, with the gestures everyone already knows: tap the right side for the next
 * one, the left side to go back, hold to stop. Each frame keeps its own proportions.
 */
export function Stories({ frames, label, ratio, className = "" }: Props) {
  const screen = useRef<HTMLDivElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const bars = useRef<HTMLSpanElement>(null);
  const elapsed = useRef(0);
  const press = useRef({ at: 0, held: false });
  const [index, setIndex] = useState(0);
  const [visible, setVisible] = useState(false);
  const [holding, setHolding] = useState(false);
  const [wanted, setWanted] = useState<boolean | null>(null);
  const reduced = useMedia(REDUCED);
  const auto = wanted ?? !reduced;
  const running = visible && auto && !holding;
  const current = frames[index]!;

  useEffect(() => {
    const io = new IntersectionObserver(([entry]) => setVisible(entry?.isIntersecting ?? false), { threshold: 0.45 });
    io.observe(screen.current!);
    return () => io.disconnect();
  }, []);

  function go(next: number) {
    elapsed.current = 0;
    setIndex((next + frames.length) % frames.length);
  }

  useEffect(() => {
    const clip = video.current;
    if (!running) return clip?.pause();
    void clip?.play().catch(() => {});
    let raf = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = (now - last) / 1000;
      last = now;
      if (!clip) elapsed.current += dt / STILL;
      else if (clip.duration) elapsed.current = clip.ended ? 1 : clip.currentTime / clip.duration;
      (bars.current!.children[index] as HTMLElement).style.setProperty("--done", String(Math.min(1, elapsed.current)));
      if (elapsed.current >= 1) {
        elapsed.current = 0;
        return setIndex((index + 1) % frames.length);
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [running, index, frames.length]);

  /** A long press stops the story and must not also count as a tap. */
  const tap = (step: number) => () => {
    if (press.current.held) return;
    go(index + step);
  };

  return (
    <div className={`stories ${className}`} role="group" aria-roledescription="carousel" aria-label={label}>
      <div
        ref={screen}
        className="stories-screen"
        style={{ "--ratio": ratio } as CSSProperties}
        onPointerDown={() => {
          press.current = { at: performance.now(), held: false };
          setHolding(true);
        }}
        onPointerUp={() => {
          press.current.held = performance.now() - press.current.at > 260;
          setHolding(false);
        }}
        onPointerLeave={() => setHolding(false)}
        onPointerCancel={() => setHolding(false)}
        onContextMenu={(event) => event.preventDefault()}
      >
        <Image key={current.poster} src={current.poster} alt={current.alt} fill sizes="(max-width: 760px) 80vw, 360px" className="object-cover" />
        {current.video ? (
          <video
            key={current.video}
            ref={video}
            src={current.video}
            poster={current.poster}
            muted
            playsInline
            preload="metadata"
            {...{ "webkit-playsinline": "" }}
            aria-hidden="true"
            className="absolute inset-0 h-full w-full object-cover"
          />
        ) : null}
        <span ref={bars} className="stories-bars" aria-hidden="true">
          {frames.map((frame, i) => (
            <span key={frame.poster} data-state={i < index ? "seen" : i === index ? "now" : undefined} />
          ))}
        </span>
        <button type="button" className="stories-back" aria-label="Previous" onClick={tap(-1)} />
        <button type="button" className="stories-next" aria-label="Next" onClick={tap(1)} />
      </div>
      <div className="stories-text">
        <div aria-live={auto ? "off" : "polite"}>
          <p className="t-3 font-semibold">{current.title}</p>
          <p className="quiet mt-1">{current.text}</p>
        </div>
        <button type="button" className="chip !px-3" aria-label={auto ? "Pause" : "Play"} onClick={() => setWanted(!auto)}>
          <PlayIcon playing={auto} />
        </button>
      </div>
      <ol className="stories-list">
        {frames.map((frame, i) => (
          <li key={frame.poster}>
            <button type="button" aria-current={i === index ? "step" : undefined} onClick={() => go(i)}>
              {frame.title}
            </button>
          </li>
        ))}
      </ol>
    </div>
  );
}
