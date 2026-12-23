"use client";

import Image from "next/image";
import { useEffect, useRef, useState, type CSSProperties, type PointerEvent } from "react";
import { T, useSay } from "@/components/site";
import type { grade } from "@/content/demos";
import { loadImage } from "@/lib/gl";
import { REDUCED, useMedia } from "@/lib/use-media";
import type { GradeState, Stats } from "./grade-engine";

type Props = typeof grade;
type Engine = { draw(state: GradeState): void; destroy(): void };
type Live = { engine: Engine; source: Stats; looks: Stats[] };

/** The panel’s own default: a match at full strength looks like a filter. */
const DEFAULT = 70;

/** peniruwarna’s idea in a shader. The photo takes on another picture’s average colour and spread. */
export function Grade({ words }: { words: Props }) {
  const { source, looks } = words;
  const say = useSay();
  const canvas = useRef<HTMLCanvasElement>(null);
  const live = useRef<Live | null>(null);
  const state = useRef<GradeState | null>(null);
  const raf = useRef(0);
  const [look, setLook] = useState(0);
  const [match, setMatch] = useState(DEFAULT);
  const [split, setSplit] = useState(0.5);
  const [ready, setReady] = useState(false);
  const reduced = useMedia(REDUCED);

  useEffect(() => {
    const el = canvas.current!;
    let cancelled = false;
    const size = new ResizeObserver(() => state.current && live.current?.engine.draw(state.current));
    const io = new IntersectionObserver(
      async ([entry]) => {
        if (!entry?.isIntersecting) return;
        io.disconnect();
        try {
          const { mountGrade, readStats } = await import("./grade-engine");
          const [image, from, ...to] = await Promise.all([
            loadImage(source.src),
            readStats(source.src),
            ...looks.map(({ src }) => readStats(src)),
          ]);
          const engine = cancelled ? null : mountGrade(el, image);
          if (!engine) return;
          live.current = { engine, source: from, looks: to };
          state.current = { match: DEFAULT / 100, split: 0.5, from, to: to[0]! };
          engine.draw(state.current);
          size.observe(el);
          setReady(true);
        } catch {
          // The photo underneath stays as it is.
        }
      },
      { rootMargin: "300px" },
    );
    io.observe(el);
    return () => {
      cancelled = true;
      io.disconnect();
      size.disconnect();
      cancelAnimationFrame(raf.current);
      live.current?.engine.destroy();
      live.current = null;
    };
  }, [source, looks]);

  function draw(next: Partial<GradeState>) {
    if (!live.current || !state.current) return;
    Object.assign(state.current, next);
    live.current.engine.draw(state.current);
  }

  function choose(index: number) {
    setLook(index);
    const target = live.current?.looks[index];
    const begin = state.current?.to;
    if (!target || !begin) return;
    cancelAnimationFrame(raf.current);
    if (reduced) return draw({ to: target });
    const start = performance.now();
    const blend = (a: Stats["mean"], b: Stats["mean"], t: number) => a.map((v, k) => v + (b[k]! - v) * t) as Stats["mean"];
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / 700);
      const e = 1 - (1 - t) ** 3;
      draw({ to: { mean: blend(begin.mean, target.mean, e), spread: blend(begin.spread, target.spread, e) } });
      if (t < 1) raf.current = requestAnimationFrame(tick);
    };
    raf.current = requestAnimationFrame(tick);
  }

  function wipe(value: number) {
    const next = Math.min(1, Math.max(0, value));
    setSplit(next);
    draw({ split: next });
  }
  const follow = (event: PointerEvent<HTMLDivElement>) => {
    const box = event.currentTarget.getBoundingClientRect();
    wipe((event.clientX - box.left) / box.width);
  };

  return (
    <div className="demo grade">
      <div
        className="grade-picture"
        style={{ aspectRatio: `${source.width} / ${source.height}`, "--split": split } as CSSProperties}
        onPointerDown={(event) => {
          event.currentTarget.setPointerCapture(event.pointerId);
          follow(event);
        }}
        onPointerMove={(event) => event.currentTarget.hasPointerCapture(event.pointerId) && follow(event)}
      >
        <Image src={source.src} alt={say(source.alt)} fill sizes="(max-width: 900px) 100vw, 64vw" draggable={false} />
        <canvas ref={canvas} data-ready={ready || undefined} aria-hidden="true" />
        <span className="grade-side" data-side="before">
          <T v={words.original} />
        </span>{" "}
        <span className="grade-side" data-side="after">
          <T v={words.matched} />
        </span>
        <input
          type="range"
          className="grade-handle"
          aria-label={say(words.compare)}
          min={0}
          max={100}
          value={Math.round(split * 100)}
          onChange={(event) => wipe(Number(event.target.value) / 100)}
        />
      </div>
      <div className="grade-desk">
        <div role="group" aria-label={say(words.copy)} className="grade-looks">
          {looks.map((item, i) => (
            <button key={item.id} type="button" aria-pressed={i === look} onClick={() => choose(i)}>
              <Image src={item.src} alt="" width={240} height={135} />
              <T v={item.name} />
            </button>
          ))}
        </div>
        <label className="grade-match">
          <span>
            <T v={words.strength} /> {match}%
          </span>
          <input
            type="range"
            min={0}
            max={100}
            value={match}
            style={{ "--value": `${match}%` } as CSSProperties}
            onChange={(event) => {
              const next = Number(event.target.value);
              setMatch(next);
              draw({ match: next / 100 });
            }}
          />
        </label>
      </div>
      <p className="note">
        <T v={words.note} />
      </p>
    </div>
  );
}
