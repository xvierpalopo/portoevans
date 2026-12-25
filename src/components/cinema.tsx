"use client";

import { useEffect, useRef, useState } from "react";
import type { Both } from "@/content/both";
import { filmSound } from "@/lib/sound";
import { PHONE, REDUCED, useMedia } from "@/lib/use-media";
import { embedUrl, whenPlaying } from "@/lib/youtube";
import { useSay, useSite } from "./site";
import "./cinema.css";

type Props = {
  /** The silent loop, for wide screens and for phones. */
  video: string;
  small: string;
  poster: string;
  title: Both;
  sound: { on: Both; off: Both };
  /** The full film with its sound, and the second it starts at. */
  youtube: string;
  at?: number;
};

/**
 * The film starts by itself, silent, when it comes into view. The button in the corner swaps in the full version with
 * sound, and the loop keeps running underneath until that one is really playing. A tap on the picture holds it.
 */
export function Cinema({ video, small, poster, title, sound, youtube, at = 0 }: Props) {
  const say = useSay();
  const { words } = useSite();
  const phone = useMedia(PHONE);
  const reduced = useMedia(REDUCED);
  const box = useRef<HTMLDivElement>(null);
  const player = useRef<HTMLVideoElement>(null);
  const [near, setNear] = useState(false);
  const [live, setLive] = useState(false);
  const [stopped, setStopped] = useState(false);
  const [loud, setLoud] = useState(false);
  const [talking, setTalking] = useState(false);
  const halted = stopped !== reduced;
  const src = phone ? small : video;

  useEffect(() => {
    const io = new IntersectionObserver(([entry]) => entry?.isIntersecting && setNear(true), { rootMargin: "800px" });
    io.observe(box.current!);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    const el = player.current;
    if (!el) return;
    if (halted || talking) return el.pause();
    const io = new IntersectionObserver(([entry]) => (entry?.isIntersecting ? void el.play().catch(() => {}) : el.pause()), { threshold: 0.3 });
    io.observe(el);
    return () => io.disconnect();
  }, [near, halted, talking, src]);

  useEffect(() => {
    if (!loud) return;
    // The page’s own music makes room. Out of sight is out of earshot.
    const done = filmSound();
    const io = new IntersectionObserver(([entry]) => {
      if (entry?.isIntersecting) return;
      setLoud(false);
      setTalking(false);
    });
    io.observe(box.current!);
    return () => {
      io.disconnect();
      done();
    };
  }, [loud]);

  return (
    <div ref={box} className="cinema-view" data-screen>
      {/* A plain img: the poster has to be the exact first frame of the loop. */}
      <img src={poster} alt="" loading="lazy" decoding="async" />
      {near ? <video key={src} ref={player} src={src} poster={poster} muted loop playsInline preload="metadata" data-live={live || undefined} onPlaying={() => setLive(true)} /> : null}
      <button type="button" className="cinema-hold" aria-label={`${say(halted ? words.play : words.pause)}: ${say(title)}`} onClick={() => setStopped(!stopped)} />
      {loud ? (
        <iframe
          data-live={talking || undefined}
          src={embedUrl(youtube, at, true)}
          title={say(title)}
          onLoad={(event) => whenPlaying(event.currentTarget, () => setTalking(true))}
          allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
          referrerPolicy="strict-origin-when-cross-origin"
        />
      ) : null}
      <button
        type="button"
        className="cinema-sound"
        aria-pressed={loud}
        onClick={() => {
          setTalking(false);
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
