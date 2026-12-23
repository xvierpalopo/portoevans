"use client";

import Image from "next/image";
import { useState } from "react";
import type { esports, finals } from "@/content/esports";
import { embedUrl, stillUrl, watchUrl, whenPlaying } from "@/lib/youtube";
import { Play } from "./media";
import { Out, T, useSay } from "./site";

const clock = (s: number) => {
  const pad = (n: number) => String(n).padStart(2, "0");
  const h = Math.floor(s / 3600);
  const rest = `${pad(Math.floor((s % 3600) / 60))}:${pad(s % 60)}`;
  return h ? `${h}:${rest}` : rest;
};

/** Two finals. Every moment gets its own fresh player over the broadcast’s still, so nothing can go blank. */
export function MatchReel({ matches, words }: { matches: typeof finals; words: Pick<typeof esports, "play" | "from" | "youtube"> }) {
  const say = useSay();
  const [index, setIndex] = useState(matches.length - 1);
  /** Counts up on every press, so choosing the same moment twice starts it again. */
  const [take, setTake] = useState<{ at: number; id: number } | null>(null);
  const [moving, setMoving] = useState(0);
  const match = matches[index]!;
  const play = (at: number) => setTake((now) => ({ at, id: (now?.id ?? 0) + 1 }));

  return (
    <div className="reel">
      <div role="group" className="reel-tabs">
        {matches.map((item, i) => (
          <button
            key={item.video}
            type="button"
            aria-pressed={i === index}
            onClick={() => {
              setIndex(i);
              setTake(null);
            }}
          >
            <strong>
              {item.year}: {say(item.result)}
            </strong>
            <span>{item.nickname}</span>
          </button>
        ))}
      </div>
      <div>
        <p className="reel-score">
          <span>{match.team}</span>
          <b>{match.score}</b>
          <span>{match.opponent}</span>
        </p>
        <div className="screen" data-moving={(take && moving === take.id) || undefined}>
          <Image key={match.video} src={stillUrl(match.video)} alt="" fill sizes="(max-width: 1023px) 100vw, 62vw" />
          {take ? (
            <iframe
              key={take.id}
              onLoad={(event) => whenPlaying(event.currentTarget, () => setMoving(take.id))}
              src={embedUrl(match.video, take.at)}
              title={`Kosayu Olympic League ${match.year}, ${say(words.from)} ${clock(take.at)}`}
              allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
              referrerPolicy="strict-origin-when-cross-origin"
              allowFullScreen
            />
          ) : (
            <button type="button" className="screen-play" onClick={() => play(match.moments[0]!.at)}>
              <span className="btn">
                <Play />
                <T v={words.play} />
              </span>
            </button>
          )}
        </div>
      </div>
      <div className="reel-side">
        <p className="lead">
          <T v={match.summary} />
        </p>
        <ul>
          {match.moments.map((m) => (
            <li key={m.at}>
              <button type="button" aria-pressed={take?.at === m.at} onClick={() => play(m.at)}>
                <span>{clock(m.at)}</span>
                <span>
                  <strong>
                    <T v={m.label} />
                  </strong>
                  <T v={m.note} />
                </span>
              </button>
            </li>
          ))}
        </ul>
        <Out className="btn btn-line" href={watchUrl(match.video)}>
          <T v={words.youtube} />
        </Out>
      </div>
    </div>
  );
}
