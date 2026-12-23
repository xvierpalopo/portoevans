"use client";

import Image from "next/image";
import { useState } from "react";
import type { Match } from "@/content/schema";
import { embedUrl, stillUrl, watchUrl, whenPlaying } from "@/lib/youtube";
import { PlayIcon } from "./play-icon";

const clock = (s: number) => {
  const pad = (n: number) => String(n).padStart(2, "0");
  const h = Math.floor(s / 3600);
  const rest = `${pad(Math.floor((s % 3600) / 60))}:${pad(s % 60)}`;
  return h ? `${h}:${rest}` : rest;
};

/**
 * Two finals on a broadcast board. Every moment gets its own fresh iframe with YouTube’s own
 * controls, over the broadcast’s still. Nothing is reused between videos, so nothing can go blank.
 */
export function MatchReel({ matches }: { matches: Match[] }) {
  const [index, setIndex] = useState(matches.length - 1);
  /** Counts up on every press, so choosing the same moment twice starts it again. */
  const [take, setTake] = useState<{ at: number; id: number } | null>(null);
  /** The take that is playing. Until then the broadcast’s still stays on screen. */
  const [loaded, setLoaded] = useState(0);

  const match = matches[index]!;
  const at = take?.at ?? match.moments[0]!.at;
  const [ours, theirs] = match.score.split("–");

  const play = (seconds: number) => setTake((now) => ({ at: seconds, id: (now?.id ?? 0) + 1 }));

  function choose(next: number) {
    if (next === index) return;
    setIndex(next);
    // Someone already watching keeps watching, from the other final’s first moment.
    if (take) setTake({ at: matches[next]!.moments[0]!.at, id: take.id + 1 });
  }

  return (
    <div className="hud">
      <div role="group" aria-label="Choose a final" className="hud-tabs">
        {matches.map((item, i) => (
          <button key={item.video} type="button" className="final-tab" aria-pressed={i === index} onClick={() => choose(i)}>
            <span className="t-3 font-semibold">
              {item.year}, {item.result.toLowerCase()}
            </span>{" "}
            <span className="t-small">
              as <strong className="font-semibold">{item.nickname}</strong>
            </span>
          </button>
        ))}
      </div>

      <div className="hud-main">
        <div className="hud-board">
          <span className="hud-team" data-ours>
            {match.team}
          </span>{" "}
          <span className="hud-score t-2">
            <span>{ours}</span>
            <span aria-hidden="true">:</span>
            <span className="sr-only"> to </span>
            <span>{theirs}</span>
          </span>{" "}
          <span className="hud-team">{match.opponent}</span>
        </div>
        <div className="screen">
          <Image key={match.video} src={stillUrl(match.video)} alt="" fill sizes="(max-width: 1023px) 100vw, 62vw" className="object-cover" />
          {take && loaded !== take.id ? <span className="screen-wait t-small">Loading {clock(take.at)}</span> : null}
          {take ? (
            <iframe
              key={take.id}
              data-loaded={loaded === take.id || undefined}
              onLoad={(event) => whenPlaying(event.currentTarget, () => setLoaded(take.id))}
              src={embedUrl(match.video, take.at)}
              title={`${match.year} grand final, from ${clock(take.at)}`}
              allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
              referrerPolicy="strict-origin-when-cross-origin"
              allowFullScreen
            />
          ) : (
            <button type="button" className="screen-poster" onClick={() => play(at)}>
              <span className="screen-play btn btn-butter">
                <PlayIcon />
                Play from {clock(at)}
              </span>
            </button>
          )}
        </div>
        <div className="hud-time">
          <span className="t-small quiet">00:00</span>{" "}
          <span className="hud-line">
            {match.moments.map((moment) => (
              <button
                key={moment.at}
                type="button"
                aria-label={`${clock(moment.at)}, ${moment.label}`}
                aria-pressed={take?.at === moment.at}
                style={{ left: `${(moment.at / match.length) * 100}%` }}
                onClick={() => play(moment.at)}
              />
            ))}
          </span>{" "}
          <span className="t-small quiet">{clock(match.length)}</span>
        </div>
      </div>

      <div className="hud-side">
        <p className="quiet">{match.summary}</p>
        <ul aria-label={`Moments from the ${match.year} final`} className="hud-moments">
          {match.moments.map((moment) => (
            <li key={moment.at}>
              <button type="button" className="moment" aria-pressed={take?.at === moment.at} onClick={() => play(moment.at)}>
                <span className="moment-time">{clock(moment.at)}</span> <span className="font-semibold">{moment.label}</span>{" "}
                <span className="t-small quiet">{moment.note}</span>
              </button>
            </li>
          ))}
        </ul>
        <a href={watchUrl(match.video, at)} target="_blank" rel="noopener" className="link inline-block py-2.5 font-semibold">
          Open the {match.year} broadcast on YouTube<span className="sr-only"> (new tab)</span>
        </a>
      </div>
    </div>
  );
}
