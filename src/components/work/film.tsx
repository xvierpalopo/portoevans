"use client";

import { useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import { T, useSay, useSite } from "@/components/site";
import { Teaser } from "@/components/teaser";
import type { Both } from "@/content/both";
import type { Recording } from "@/content/recordings";
import { filmSound } from "@/lib/sound";
import { PHONE, REDUCED, useMedia } from "@/lib/use-media";

type Shapes = Pick<Recording, "wide" | "tall">;

/** A silent loop inside a link: nothing to press, only the picture. `on` plays it, `near` fetches it ahead of time. */
export function Reel({ film, on, near = on, eager }: { film: Shapes; on: boolean; near?: boolean; eager?: boolean }) {
  const phone = useMedia(PHONE);
  const reduced = useMedia(REDUCED);
  /** False in the first HTML, which can’t know the screen yet and would send phones the wide film. */
  const awake = useMedia("all");
  const player = useRef<HTMLVideoElement>(null);
  const [live, setLive] = useState(false);
  const { video, poster } = phone ? film.tall : film.wide;

  useEffect(() => {
    const el = player.current;
    if (!el) return;
    if (on && !reduced) void el.play().catch(() => {});
    else el.pause();
  }, [on, near, awake, reduced, video]);

  return (
    <span className="reel" data-one={film.tall.poster === film.wide.poster || undefined}>
      <picture>
        <source media={PHONE} srcSet={film.tall.poster} />
        {/* A plain img, because next/image has no art direction. */}
        <img src={film.wide.poster} alt="" loading={eager ? "eager" : "lazy"} decoding="async" />
      </picture>
      {near && awake && !reduced ? <video key={video} ref={player} src={video} poster={poster} muted loop playsInline preload="metadata" tabIndex={-1} data-live={live || undefined} onPlaying={() => setLive(true)} /> : null}
    </span>
  );
}

/** The same loop, playing whenever it is on screen. */
export function ReelInView({ film }: { film: Shapes }) {
  const box = useRef<HTMLSpanElement>(null);
  const [near, setNear] = useState(false);
  const [on, setOn] = useState(false);
  useEffect(() => {
    const ahead = new IntersectionObserver(([entry]) => entry?.isIntersecting && setNear(true), { rootMargin: "700px" });
    const seen = new IntersectionObserver(([entry]) => setOn(!!entry?.isIntersecting), { threshold: 0.15 });
    ahead.observe(box.current!);
    seen.observe(box.current!);
    return () => {
      ahead.disconnect();
      seen.disconnect();
    };
  }, []);
  return (
    <span ref={box} className="reel-box">
      <Reel film={film} on={on} near={near} />
    </span>
  );
}

/** The recording, and what happens in it. Pressing a line jumps the film there; the line under it runs with the film. */
export function Chapters({ film, alt, label, tilt, className = "" }: { film: Recording; alt: Both; label: Both; tilt?: number; className?: string }) {
  const say = useSay();
  const root = useRef<HTMLDivElement>(null);
  const bars = useRef<(HTMLElement | null)[]>([]);
  const [now, setNow] = useState(0);
  const phone = useMedia(PHONE);
  const moments = useMemo(() => film.moments.map((m) => (phone && m.tall !== undefined ? { ...m, at: m.tall } : m)), [film, phone]);

  useEffect(() => {
    const el = root.current!;
    if (!moments.length) return;
    // `timeupdate` doesn’t bubble, but it can be caught on the way down.
    const follow = (e: Event) => {
      const { currentTime: t, duration } = e.target as HTMLVideoElement;
      const i = Math.max(0, moments.findLastIndex((m) => m.at <= t + 0.05));
      const end = moments[i + 1]?.at ?? (duration || moments[i]!.at + 3);
      setNow(i);
      bars.current.forEach((bar, k) => bar?.style.setProperty("--p", (k === i ? Math.min(1, (t - moments[i]!.at) / Math.max(0.1, end - moments[i]!.at)) : 0).toFixed(3)));
    };
    el.addEventListener("timeupdate", follow, true);
    return () => el.removeEventListener("timeupdate", follow, true);
  }, [moments]);

  return (
    <div ref={root} className={`chapters ${className}`}>
      <Teaser film={film} alt={alt} tilt={tilt} />
      {moments.length ? (
        <ol aria-label={say(label)} style={{ "--n": moments.length } as CSSProperties}>
          {moments.map((moment, i) => (
            <li key={moment.en}>
              <button
                type="button"
                aria-current={i === now || undefined}
                onClick={() => {
                  const video = root.current!.querySelector("video");
                  if (!video) return;
                  video.currentTime = moment.at + 0.02;
                  setNow(i);
                  // A film that was held still starts again: someone asked to see this part.
                  if (video.paused) root.current!.querySelector<HTMLButtonElement>(".teaser-play")?.click();
                }}
              >
                <i ref={(el) => void (bars.current[i] = el)} aria-hidden="true" />
                <span>
                  <T v={moment} />
                </span>
              </button>
            </li>
          ))}
        </ol>
      ) : null}
    </div>
  );
}

/** A film of our own with its own sound. It starts silent; the button in the corner turns the sound on. */
export function Loud({ video, poster, title, sound }: { video: string; poster: string; title: Both; sound: { on: Both; off: Both } }) {
  const say = useSay();
  const { words } = useSite();
  const reduced = useMedia(REDUCED);
  const player = useRef<HTMLVideoElement>(null);
  const line = useRef<HTMLElement>(null);
  const [near, setNear] = useState(false);
  const [stopped, setStopped] = useState(false);
  const [loud, setLoud] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const halted = stopped !== reduced;

  useEffect(() => {
    const io = new IntersectionObserver(([entry]) => entry?.isIntersecting && setNear(true), { rootMargin: "700px" });
    io.observe(box.current!);
    return () => io.disconnect();
  }, []);
  useEffect(() => {
    const el = player.current;
    if (!el) return;
    if (halted) return el.pause();
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) return void el.play().catch(() => {});
        // Out of sight, out of earshot.
        el.pause();
        el.muted = true;
        setLoud(false);
      },
      { threshold: 0.3 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [near, halted]);
  // The page’s own music makes room while the film can be heard.
  useEffect(() => {
    if (loud) return filmSound();
  }, [loud]);

  return (
    <div ref={box} className="cinema-view">
      <img src={poster} alt="" loading="lazy" decoding="async" />
      {near ? (
        <video ref={player} src={video} poster={poster} muted loop playsInline preload="metadata" data-live="" onTimeUpdate={(e) => line.current?.style.setProperty("--at", (e.currentTarget.currentTime / (e.currentTarget.duration || 1)).toFixed(4))} />
      ) : null}
      <button type="button" className="cinema-hold" aria-label={`${say(halted ? words.play : words.pause)}: ${say(title)}`} onClick={() => setStopped(!stopped)} />
      <i ref={line} className="cinema-time" aria-hidden="true" />
      <button
        type="button"
        className="cinema-sound"
        aria-pressed={loud}
        onClick={() => {
          const el = player.current;
          if (!el) return;
          el.muted = loud;
          if (!loud) {
            // Someone who asks for the sound wants the film from its start.
            el.currentTime = 0;
            setStopped(reduced);
            void el.play().catch(() => {});
          }
          setLoud(!loud);
        }}
      >
        <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M4 9.5v5h3.2L12 18.5v-13L7.2 9.5H4Z" fill="currentColor" />
          {loud ? <path d="M15.5 9a4.2 4.2 0 0 1 0 6M18 6.5a7.8 7.8 0 0 1 0 11" /> : <path d="m16 9.5 5 5m0-5-5 5" />}
        </svg>
        <span>{say(loud ? sound.on : sound.off)}</span>
      </button>
    </div>
  );
}
