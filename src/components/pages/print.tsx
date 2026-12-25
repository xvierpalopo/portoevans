"use client";

import Image from "next/image";
import { createContext, useContext, useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import type { Both } from "@/content/both";
import type { PhotoWords } from "@/content/roll";
import { REDUCED, useMedia } from "@/lib/use-media";
import { useTilt } from "../lit";
import { usePhotos, type Shot } from "../roll/lightbox";
import { T, useSay, useSite } from "../site";

const Opened = createContext<(src: string) => object>(() => ({}));

/** Every photo on the page in one album: open one, and the others are a swipe away. */
export function Album({ list, words, children }: { list: Shot[]; words: PhotoWords; children: ReactNode }) {
  const photos = usePhotos(list, words);
  return (
    <Opened value={(src) => photos.bind(list.findIndex((p) => p.src === src))}>
      {children}
      {photos.view}
    </Opened>
  );
}

type Place = { className?: string; sizes: string; first?: boolean };

/** A real photo on paper, whole, a finger’s width in front of the wall. Its shadow turns with the hour (story.css). */
export function Print({ src, width, height, alt, caption, className = "", sizes, first }: Shot & Place) {
  const say = useSay();
  const open = useContext(Opened);
  const paper = useRef<HTMLDivElement>(null);
  useTilt(paper, 4);
  return (
    <figure className={`print ${className}`} data-scrub="cover" style={{ "--r": (width / height).toFixed(4) } as CSSProperties}>
      <div className="print-hang">
        <i className="cast scrub" aria-hidden="true" />
        <div ref={paper} className="paper tilt">
          <button type="button" className="photo" {...open(src)}>
            <Image src={src} width={width} height={height} alt={say(alt)} sizes={sizes} preload={first} draggable={false} />
          </button>
        </div>
      </div>
      {caption ? (
        <figcaption>
          <T v={caption} />
        </figcaption>
      ) : null}
    </figure>
  );
}

type Moment = { poster: string; video?: string; width: number; height: number; alt: Both; title: Both; text: Both };

/** One of his own stories, printed at the size of a phone in a hand. It loops while it is on screen, a tap holds it. */
export function StoryPrint({ video, poster, width, height, alt, title, text }: Moment) {
  const say = useSay();
  const { words } = useSite();
  const reduced = useMedia(REDUCED);
  const paper = useRef<HTMLDivElement>(null);
  const player = useRef<HTMLVideoElement>(null);
  const [stopped, setStopped] = useState(false);
  const halted = stopped !== reduced;
  useTilt(paper, 6);

  useEffect(() => {
    const el = player.current;
    if (!el) return;
    if (halted) return el.pause();
    const io = new IntersectionObserver(([entry]) => (entry?.isIntersecting ? void el.play().catch(() => {}) : el.pause()), { threshold: 0.2 });
    io.observe(el);
    return () => io.disconnect();
  }, [halted]);

  return (
    <li className="moment">
      <div className="print-hang">
        <i className="cast" data-lamp aria-hidden="true" />
        <div ref={paper} className="paper tilt">
          <button type="button" aria-label={`${say(halted ? words.play : words.pause)}: ${say(alt)}`} onClick={() => setStopped(!stopped)}>
            <video ref={player} src={video} poster={poster} width={width} height={height} muted loop playsInline preload="metadata" />
          </button>
        </div>
      </div>
      <h3 className="h3">
        <T v={title} />
      </h3>
      <p>
        <T v={text} />
      </p>
    </li>
  );
}
