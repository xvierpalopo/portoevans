"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { REDUCED, useMedia } from "@/lib/use-media";
import { createPlayer, watchUrl, type YouTubePlayer } from "@/lib/youtube";
import { PlayIcon } from "./play-icon";

type Props = { id: string; title: string; poster: string; alt: string; caption: string };

/** Seconds. The film opens with school logos and ends on YouTube’s suggestions, so the loop stays between them. */
const START = 12;
const END = 93;
/** YouTube shows its own buttons for about three seconds after a start or a seek. The still covers them. */
const COVER = 3200;
const STALL = 7000;

/** The teaser as moving wallpaper: muted, looping, only alive near the screen. */
export function TeaserPlayer({ id, title, poster, alt, caption }: Props) {
  const frame = useRef<HTMLDivElement>(null);
  const box = useRef<HTMLDivElement>(null);
  const player = useRef<YouTubePlayer | null>(null);
  const [near, setNear] = useState(false);
  const [wanted, setWanted] = useState<boolean | null>(null);
  const [live, setLive] = useState(false);
  const [sound, setSound] = useState(false);
  const reduced = useMedia(REDUCED);
  const play = near && (wanted ?? !reduced);

  useEffect(() => {
    const el = frame.current!;
    const io = new IntersectionObserver(([entry]) => setNear(entry?.isIntersecting ?? false), { rootMargin: "40% 0px" });
    // Keep the player at 1280 wide and scale it, cropping at least 60px of YouTube’s bars above and below.
    const fit = new ResizeObserver(([entry]) => {
      const { width, height } = entry!.contentRect;
      el.style.setProperty("--fit", String(Math.max(width / 1280, height / 600)));
    });
    io.observe(el);
    fit.observe(el);
    return () => {
      io.disconnect();
      fit.disconnect();
    };
  }, []);

  useEffect(() => {
    if (!play) return;
    let cancelled = false;
    let last: number | null = null;
    let runningSince = 0;
    let movedAt = performance.now();

    if (player.current) {
      player.current.playVideo();
    } else {
      createPlayer(box.current!, {
        videoId: id,
        title,
        playerVars: { autoplay: 1, mute: 1, controls: 0, disablekb: 1, loop: 1, playlist: id, start: START },
        events: { onAutoplayBlocked: () => setWanted(false) },
      }).then(
        (created) => {
          if (cancelled) created.destroy();
          else player.current = created;
        },
        () => {},
      );
    }

    // The clock is the only signal needed: it says when the film moves, stalls or reaches the end.
    const watch = window.setInterval(() => {
      const time = player.current?.getCurrentTime?.();
      if (time === undefined) return;
      const now = performance.now();
      if (last !== null && time !== last) {
        runningSince ||= now;
        movedAt = now;
        if (now - runningSince > COVER) setLive(true);
      }
      last = time;
      if (time > END || now - movedAt > STALL) {
        setLive(false);
        last = null;
        runningSince = 0;
        movedAt = now;
        player.current?.seekTo(START, true);
        player.current?.playVideo();
      }
    }, 400);

    return () => {
      cancelled = true;
      window.clearInterval(watch);
      player.current?.pauseVideo?.();
      setLive(false);
    };
  }, [play, id, title]);

  useEffect(() => () => player.current?.destroy?.(), []);

  const toggleSound = () => {
    if (!player.current) return;
    if (sound) player.current.mute();
    else player.current.unMute();
    setSound(!sound);
  };

  return (
    <figure>
      <div ref={frame} className="film" data-live={live || undefined}>
        <div className="film-player">
          <div ref={box} className="h-full w-full" />
        </div>
        <Image src={poster} alt={alt} fill sizes="100vw" className="film-poster object-cover" />
      </div>
      <div className="wrap mt-5 grid gap-x-6 gap-y-5 md:grid-cols-12 md:items-start">
        <figcaption className="quiet max-w-[56ch] md:col-span-7">{caption}</figcaption>
        <div className="grid grid-cols-2 gap-2 sm:flex md:col-span-5 md:justify-end">
          <button type="button" className="btn btn-line" onClick={() => setWanted(!play)}>
            <PlayIcon playing={play} />
            {play ? "Pause" : "Play"}
          </button>
          <button type="button" className="btn btn-line" aria-pressed={sound} disabled={!live} onClick={toggleSound}>
            {sound ? "Sound off" : "Sound on"}
          </button>
          <a href={watchUrl(id)} target="_blank" rel="noopener" className="btn btn-butter col-span-2">
            Watch on YouTube<span className="sr-only"> (new tab)</span>
          </a>
        </div>
      </div>
    </figure>
  );
}
