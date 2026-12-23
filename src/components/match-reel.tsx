"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import type { Match } from "@/content/schema";
import { createPlayer, watchUrl, type YouTubePlayer } from "@/lib/youtube";
import { PlayIcon } from "./play-icon";

const clock = (s: number) => {
  const pad = (n: number) => String(n).padStart(2, "0");
  const h = Math.floor(s / 3600);
  const rest = `${pad(Math.floor((s % 3600) / 60))}:${pad(s % 60)}`;
  return h ? `${h}:${rest}` : rest;
};

type Cue = { video: string; at: number };

/** Two finals, one screen. A moment loads its stream and starts there, muted, without leaving the page. */
export function MatchReel({ matches }: { matches: Match[] }) {
  const box = useRef<HTMLDivElement>(null);
  const player = useRef<YouTubePlayer | null>(null);
  const cue = useRef<Cue | null>(null);
  const loading = useRef(false);
  const [index, setIndex] = useState(matches.length - 1);
  const [at, setAt] = useState<number | null>(null);
  const [muted, setMuted] = useState(true);
  const [failed, setFailed] = useState(false);

  const match = matches[index]!;
  const current = match.moments.find((moment) => moment.at === at) ?? match.moments[0]!;
  const started = at !== null;

  useEffect(() => () => player.current?.destroy(), []);

  function play(next: number, seconds: number) {
    const { video } = matches[next]!;
    const sameVideo = cue.current?.video === video;
    setIndex(next);
    setAt(seconds);
    setFailed(false);
    cue.current = { video, at: seconds };

    if (player.current) {
      if (sameVideo) {
        player.current.seekTo(seconds, true);
        player.current.playVideo();
      } else {
        player.current.loadVideoById({ videoId: video, startSeconds: seconds });
      }
      return;
    }
    if (loading.current) return;
    loading.current = true;

    let created: YouTubePlayer | null = null;
    const ready = () => {
      if (!created || !cue.current) return;
      player.current = created;
      // Someone may have picked another moment while the player was loading.
      if (cue.current.video !== video || cue.current.at !== seconds) {
        created.loadVideoById({ videoId: cue.current.video, startSeconds: cue.current.at });
      }
    };
    createPlayer(box.current!, {
      videoId: video,
      title: "Kosayu Olympic League grand finals",
      playerVars: { autoplay: 1, mute: 1, start: seconds },
      events: {
        onReady: ready,
        onStateChange: () => player.current && setMuted(player.current.isMuted()),
        onError: () => setFailed(true),
      },
    })
      .then((result) => {
        if (box.current?.isConnected) created = result;
        else result.destroy();
      })
      .catch(() => {
        setFailed(true);
        setAt(null);
        cue.current = null;
      })
      .finally(() => (loading.current = false));
  }

  function choose(next: number) {
    if (next === index) return;
    if (started) play(next, matches[next]!.moments[0]!.at);
    else setIndex(next);
  }

  function toggleSound() {
    const live = player.current;
    if (!live) return;
    const wasMuted = live.isMuted();
    if (wasMuted) live.unMute();
    else live.mute();
    setMuted(!wasMuted);
  }

  return (
    <div className="grid grid-cols-1 gap-x-6 gap-y-5 lg:grid-cols-12 lg:grid-rows-[auto_1fr]">
      <div role="group" aria-label="Choose a final" className="grid grid-cols-2 gap-2 lg:col-span-4 lg:col-start-9 lg:row-start-1">
        {matches.map((item, i) => (
          <button key={item.video} type="button" className="final-tab" aria-pressed={i === index} onClick={() => choose(i)}>
            <span className="t-3 font-semibold">
              {item.year}, {item.result.toLowerCase()}
            </span>
            <span className="t-small">
              as <strong className="font-semibold">{item.nickname}</strong>
            </span>
          </button>
        ))}
      </div>

      <div className="lg:col-span-8 lg:row-span-2 lg:row-start-1">
        <div className="screen">
          <div ref={box} className="screen-player" />
          {started ? null : (
            <button
              type="button"
              className="screen-poster"
              aria-label={`Play the ${match.year} final from ${current.label}`}
              onClick={() => play(index, current.at)}
            >
              <Image
                key={match.video}
                src={`https://i.ytimg.com/vi/${match.video}/maxresdefault.jpg`}
                alt=""
                fill
                sizes="(max-width: 1023px) 92vw, 62vw"
                className="object-cover"
              />
              <span className="screen-play btn btn-butter">
                <PlayIcon />
                Play from {clock(current.at)}
              </span>
            </button>
          )}
        </div>
        <div className="screen-bar">
          <p className="t-small min-w-0 py-2 leading-snug" aria-live="polite">
            {failed ? "The player didn’t load." : `${match.team} ${match.score} ${match.opponent}`}
          </p>
          <div className="flex flex-none">
            {started && !failed ? (
              <button type="button" onClick={toggleSound}>
                {muted ? "Sound on" : "Sound off"}
              </button>
            ) : null}
            <a href={watchUrl(match.video, current.at)} target="_blank" rel="noopener" className="text-butter">
              <span className="sm:hidden">YouTube</span>
              <span className="hidden sm:inline">Open on YouTube</span>
              <span className="sr-only"> (new tab)</span>
            </a>
          </div>
        </div>
      </div>

      <div className="lg:col-span-4 lg:col-start-9 lg:row-start-2">
        <p className="quiet pb-5">{match.summary}</p>
        <ul aria-label={`Moments from the ${match.year} final`} className="border-b border-paper/20">
          {match.moments.map((moment) => (
            <li key={moment.at}>
              <button type="button" className="moment" aria-pressed={moment.at === at} onClick={() => play(index, moment.at)}>
                <span className="moment-time">{clock(moment.at)}</span>
                <span className="font-semibold">{moment.label}</span>
                <span className="t-small quiet col-start-2">{moment.note}</span>
              </button>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
