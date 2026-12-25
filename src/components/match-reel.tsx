"use client";

import Image from "next/image";
import { useEffect, useMemo, useRef, useState, type CSSProperties, type MouseEvent, type PointerEvent } from "react";
import type { esports, finals } from "@/content/esports";
import { feels, Flick, settle } from "@/lib/spring";
import { REDUCED, tick } from "@/lib/use-media";
import { embedUrl, stillUrl, watchUrl, whenPlaying } from "@/lib/youtube";
import { sfx } from "./head/sfx";
import { Block } from "./lit";
import { Play } from "./media";
import { Reversal } from "./pages/reversal";
import { Out, T, useSay } from "./site";

type Match = (typeof finals)[number];
type Words = Pick<typeof esports, "play" | "from" | "youtube">;

const clock = (s: number) => {
  const pad = (n: number) => String(n).padStart(2, "0");
  const h = Math.floor(s / 3600);
  const rest = `${pad(Math.floor((s % 3600) / 60))}:${pad(Math.floor(s) % 60)}`;
  return h ? `${h}:${rest}` : rest;
};

/**
 * Two finals side by side. One number, --t, runs from the first (0) to the second (1) and turns everything with it:
 * the pictures slide, the score rolls and Spartan becomes Natraps. A finger, a button and the spring all write it.
 */
function useTurn(count: number) {
  const [index, setIndex] = useState(count - 1);
  const root = useRef<HTMLDivElement>(null);
  const view = useRef<HTMLDivElement>(null);

  const turn = useMemo(() => {
    let t = count - 1;
    /** The match it stands on, or is on its way to. */
    let rest = t;
    let stop = () => {};
    let swiped = -Infinity;
    let finger: { id: number; x: number; y: number; from: number; flick: Flick; locked: boolean } | null = null;
    const width = () => view.current?.clientWidth || 1;
    const draw = (to: number) => {
      t = to;
      root.current?.style.setProperty("--t", to.toFixed(4));
    };
    const go = (to: number, speed = 0, slow = true) => {
      stop();
      if (to !== rest) sfx.page(Math.sign(to - rest));
      rest = to;
      setIndex(to);
      if (window.matchMedia(REDUCED).matches) return draw(to);
      const w = width();
      stop = settle((t - to) * w, speed, (x) => draw(to + x / w), slow ? { response: 0.87, damping: 0.9 } : feels.snap);
    };
    /** A pull that would coast a fifth of the way turns to the other match. */
    const drop = (speed: number) => {
      const moved = t - rest - (speed * 0.2) / width();
      const to = Math.abs(moved) > 0.2 ? rest + Math.sign(moved) : rest;
      go(Math.min(count - 1, Math.max(0, to)), -speed, false);
    };
    return {
      go,
      touch: {
        onPointerDown(e: PointerEvent) {
          if (!e.isPrimary || e.button !== 0) return;
          finger = { id: e.pointerId, x: e.clientX, y: e.clientY, from: t, flick: new Flick(), locked: false };
          finger.flick.add(e);
        },
        onPointerMove(e: PointerEvent) {
          if (finger?.id !== e.pointerId) return;
          finger.flick.add(e);
          const dx = e.clientX - finger.x;
          if (!finger.locked) {
            const dy = Math.abs(e.clientY - finger.y);
            if (Math.max(Math.abs(dx), dy) < 8) return;
            if (dy > Math.abs(dx)) return void (finger = null);
            finger.locked = true;
            // Picks it up where it is, even in the middle of a spring.
            stop();
            finger.from = t;
            finger.x = e.clientX;
            e.currentTarget.setPointerCapture(e.pointerId);
            return;
          }
          const to = finger.from - dx / width();
          const past = to < 0 ? to : Math.max(0, to - (count - 1));
          draw(to - past * 0.75);
        },
        onPointerUp(e: PointerEvent) {
          if (finger?.id !== e.pointerId) return;
          if (finger.locked) {
            swiped = e.timeStamp;
            drop(finger.flick.speed(e.timeStamp).x);
          }
          finger = null;
        },
        onPointerCancel() {
          if (finger?.locked) drop(0);
          finger = null;
        },
        /** A swipe that started on a button is not a click on it. */
        onClickCapture(e: MouseEvent) {
          if (e.timeStamp - swiped > 80) return;
          e.preventDefault();
          e.stopPropagation();
        },
        onDragStart: (e: { preventDefault: () => void }) => e.preventDefault(),
      },
    };
  }, [count]);

  return { index, root, view, ...turn };
}

const Year = ({ match }: { match: Match }) => (
  <>
    <strong>
      {match.year}: <T v={match.result} />
    </strong>
    <span>{match.nickname}</span>
  </>
);

/** A digit on a drum. It rolls through every number between the two scores. */
const Digit = ({ from, to }: { from: string; to: string }) => (
  <b className="drum" style={{ "--a": from, "--b": to } as CSSProperties}>
    <span>
      {[0, 1, 2, 3].map((n) => (
        <span key={n}>{n}</span>
      ))}
    </span>
  </b>
);

export function MatchReel({ matches, words }: { matches: Match[]; words: Words }) {
  const { index, root, view, go, touch } = useTurn(matches.length);
  const [before, after] = matches as [Match, Match];
  const scores = matches.map((m) => m.score.split("–")) as [string[], string[]];

  // The score rolls up from nothing the first time it is seen. Until then, and without scripts, it is simply there.
  useEffect(() => {
    const el = root.current!;
    if (window.matchMedia(REDUCED).matches || el.getBoundingClientRect().top < window.innerHeight) return;
    let stop = () => {};
    const roll = (x: number) => el.style.setProperty("--roll", (1 - x / 400).toFixed(4));
    roll(400);
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return;
        io.disconnect();
        stop = settle(400, 0, roll, { response: 1, damping: 0.89 });
      },
      { rootMargin: "0px 0px -28%" },
    );
    io.observe(el.querySelector(".board")!);
    return () => {
      io.disconnect();
      stop();
      roll(0);
    };
  }, [root]);

  return (
    <div ref={root} className="duel" style={{ "--t": matches.length - 1 } as CSSProperties}>
      <div role="group" className="duel-years">
        {matches.map((item, i) => (
          <button key={item.year} type="button" aria-pressed={i === index} onClick={() => go(i)}>
            <Year match={item} />
          </button>
        ))}
        {/* The same words in white on ink, seen through a window that moves with the match. */}
        <div className="duel-lit" aria-hidden="true">
          {matches.map((item) => (
            <span key={item.year}>
              <Year match={item} />
            </span>
          ))}
        </div>
      </div>

      <div className="duel-swipe" {...touch}>
        <p className="sr-only">
          {matches[index]!.team} {matches[index]!.score} {matches[index]!.opponent}
        </p>
        {/* Evans’ team on the left, the other one on the right. Spartan crosses over between the two years. */}
        <div className="board" aria-hidden="true">
          <span className="board-out">{before.team}</span>
          <span className="board-in">{after.opponent}</span>
          <span className="board-turn">
            <Reversal />
          </span>
          <div className="board-score">
            <Digit from={scores[0][0]!} to={scores[1][0]!} />
            <i>–</i>
            <Digit from={scores[0][1]!} to={scores[1][1]!} />
          </div>
        </div>
        <div ref={view} className="duel-view">
          <div className="duel-track">
            {matches.map((match, i) => (
              <Final key={match.year} match={match} words={words} side={i} live={i === index} />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

/**
 * One final, on one broadcast or two. It starts in the middle of a fight. Every moment gets its own fresh player over
 * the broadcast’s still, so nothing can go blank.
 */
function Final({ match, words, side, live }: { match: Match; words: Words; side: number; live: boolean }) {
  const say = useSay();
  const [reel, setReel] = useState(0);
  const cast = match.casts[reel]!;
  /** Counts up on every press, so choosing the same moment twice starts it again. */
  const [take, setTake] = useState<{ at: number; id: number } | null>(null);
  const [moving, setMoving] = useState(0);
  const [direct, setDirect] = useState(false);
  const tape = useRef<HTMLDivElement>(null);
  const time = useRef<HTMLSpanElement>(null);
  const [wasLive, setWasLive] = useState(live);
  // Turning to the other final stops this one.
  if (wasLive !== live) {
    setWasLive(live);
    if (!live) setTake(null);
  }

  const head = (at: number) => {
    tape.current?.style.setProperty("--at", ((at / cast.length) * 100).toFixed(3));
    if (time.current) time.current.textContent = clock(at);
  };
  const play = (at: number) => {
    head(at);
    setTake((now) => ({ at, id: (now?.id ?? 0) + 1 }));
  };

  /** The other broadcast. If this one was running, that one starts running too. */
  const change = (to: number) => {
    if (to === reel) return;
    tick();
    setReel(to);
    setDirect(false);
    if (take) setTake({ at: match.casts[to]!.start, id: take.id + 1 });
  };

  // YouTube tells where the film is. The playhead follows it.
  useEffect(() => {
    if (!take) return;
    const follow = ({ origin, data }: MessageEvent) => {
      if (origin !== "https://www.youtube-nocookie.com" || typeof data !== "string") return;
      try {
        const at = JSON.parse(data).info?.currentTime;
        if (typeof at === "number" && at > 1) head(at);
      } catch {
        // Not a message about the film.
      }
    };
    window.addEventListener("message", follow);
    return () => window.removeEventListener("message", follow);
  }, [take, cast]);

  /** Where the playhead stands before anyone touches it, and where the last press put it. */
  const first = take?.at ?? cast.start;
  const place = (at: number) => `${((at / cast.length) * 100).toFixed(2)}%`;

  /**
   * The tape is pulled like the scrubber of any player. It clicks into a moment when it gets close, and the broadcast
   * starts from there when the finger lets go.
   */
  const pull = useRef<{ id: number; at: number; stuck: number } | null>(null);
  const seek = (e: PointerEvent<HTMLDivElement>) => {
    const { left, width } = e.currentTarget.getBoundingClientRect();
    const raw = Math.min(1, Math.max(0, (e.clientX - left) / width)) * cast.length;
    const near = cast.moments.find((m) => Math.abs(m.at - raw) < (cast.length * 16) / width)?.at ?? -1;
    if (near >= 0 && near !== pull.current!.stuck) {
      tick();
      sfx.tick(near / cast.length);
    }
    pull.current!.stuck = near;
    pull.current!.at = near >= 0 ? near : Math.min(raw, cast.length - 20);
    head(pull.current!.at);
  };
  const scrub = {
    onPointerDown(e: PointerEvent<HTMLDivElement>) {
      if (!e.isPrimary || e.button !== 0) return;
      // The match itself is swiped sideways too. This pull is not for that.
      e.stopPropagation();
      pull.current = { id: e.pointerId, at: first, stuck: -1 };
      e.currentTarget.setPointerCapture(e.pointerId);
      seek(e);
      e.currentTarget.dataset.held = "";
    },
    onPointerMove(e: PointerEvent<HTMLDivElement>) {
      if (pull.current?.id === e.pointerId) seek(e);
    },
    onPointerUp(e: PointerEvent<HTMLDivElement>) {
      if (pull.current?.id !== e.pointerId) return;
      delete e.currentTarget.dataset.held;
      play(Math.floor(pull.current.at));
      pull.current = null;
    },
    onPointerCancel(e: PointerEvent<HTMLDivElement>) {
      if (!pull.current) return;
      delete e.currentTarget.dataset.held;
      pull.current = null;
      head(first);
    },
  };

  return (
    <article className="final" style={{ "--i": side } as CSSProperties} inert={!live} aria-label={`${match.year}, ${match.team} ${match.score} ${match.opponent}`}>
      <div className="final-main">
        <Block tilt={2.5}>
          <div className="screen" data-moving={(take && moving === take.id) || undefined}>
            {/* If our own server can’t fetch the still in time, the browser asks YouTube for it directly. */}
            <Image key={cast.video} src={stillUrl(cast.video)} alt="" fill sizes="(max-width: 999px) 100vw, 62vw" loading="eager" fetchPriority="low" draggable={false} unoptimized={direct} onError={() => setDirect(true)} />
            {take ? (
              <iframe
                key={take.id}
                onLoad={(event) => whenPlaying(event.currentTarget, () => setMoving(take.id))}
                src={embedUrl(cast.video, take.at)}
                title={`Kosayu Olympic League ${match.year}, ${say(words.from)} ${clock(take.at)}`}
                allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
                referrerPolicy="strict-origin-when-cross-origin"
              />
            ) : (
              <button type="button" className="screen-play" onClick={() => play(cast.start)}>
                <span className="btn btn-key">
                  <Play />
                  <T v={words.play} />
                </span>
              </button>
            )}
          </div>
        </Block>
        {/* The same moments as the list, at their true places in the broadcast. */}
        <div ref={tape} className="tape" aria-hidden="true" {...scrub} style={{ "--at": ((first / cast.length) * 100).toFixed(3), "--five": place(300) } as CSSProperties}>
          <div className="tape-line">
            {cast.moments.map((m) => (
              <i key={m.at} style={{ left: place(m.at) }} data-on={take?.at === m.at || undefined} />
            ))}
            <div className="tape-head">
              <span ref={time}>{clock(first)}</span>
            </div>
          </div>
          <span>00:00</span>
          <span>{clock(cast.length)}</span>
        </div>
      </div>
      <div className="final-side">
        <p className="lead">
          <T v={match.summary} />
        </p>
        {match.casts.length > 1 ? (
          <div role="group" className="final-casts">
            {match.casts.map((c, i) => (
              <button key={c.video} type="button" aria-pressed={i === reel} onClick={() => change(i)}>
                <T v={c.name!} />
              </button>
            ))}
          </div>
        ) : null}
        <ul>
          {cast.moments.map((m) => (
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
        <Out className="btn btn-line" href={watchUrl(cast.video, cast.start)}>
          <T v={words.youtube} />
        </Out>
      </div>
    </article>
  );
}
