"use client";

import Image from "next/image";
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { Block } from "@/components/lit";
import { T, useSay } from "@/components/site";
import type { grade } from "@/content/demos";
import { feels, Flick, project, rubber, springs } from "@/lib/spring";
import { REDUCED, tick } from "@/lib/use-media";
import type { GradeEngine } from "./grade-engine";

/** The panel’s own default: a match at full strength looks like a filter. */
const DEFAULT = 70;
const START = 0.42;

/**
 * Evans’ photo, and the same photo with a colour table from the real engine. The line between them is on a spring:
 * it follows the finger, keeps the speed of a throw and gives at the edges. Without WebGL the photo stays as it is.
 */
export function Grade({ words, name, way }: { words: typeof grade; name: ReactNode; way: ReactNode }) {
  const { source, looks } = words;
  const say = useSay();
  const root = useRef<HTMLDivElement>(null);
  const picture = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const range = useRef<HTMLInputElement>(null);
  const engine = useRef<GradeEngine | null>(null);
  const s = useRef<ReturnType<typeof make> | null>(null);
  const [look, setLook] = useState(0);
  const [match, setMatch] = useState(DEFAULT);
  const [ready, setReady] = useState(false);

  const make = () =>
    springs({ split: [START, feels.follow], match: [DEFAULT / 100, feels.follow], blend: [1, { response: 0.9, damping: 1 }] }, (state) => {
      engine.current?.draw(state);
      root.current?.style.setProperty("--split", state.split.toFixed(4));
      if (range.current) range.current.value = String(Math.round(state.split * 100));
    });

  useEffect(() => {
    let gone = false;
    const still = window.matchMedia(REDUCED).matches;
    s.current = make();
    void (async () => {
      const { mountGrade } = await import("./grade-engine");
      // Two mounts on one canvas would share one set of textures.
      if (gone) return;
      const made = await mountGrade(canvas.current!, source.src);
      if (!made) return;
      await made.table(looks[0]!.table);
      if (gone) return made.destroy();
      engine.current = made;
      if (still) s.current!.set({ split: START });
      else {
        // The line comes in from the right, so nobody has to guess what it does.
        s.current!.set({ split: 1 });
        s.current!.all.split.feel = { response: 1.5, damping: 0.8 };
        s.current!.to({ split: START });
      }
      setReady(true);
    })().catch(() => {});
    const size = new ResizeObserver(() => s.current?.set({}));
    size.observe(canvas.current!);
    return () => {
      gone = true;
      size.disconnect();
      s.current?.stop();
      engine.current?.destroy();
      engine.current = null;
    };
    // The words of the page never change while it is open.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ---- dragging ----
  useEffect(() => {
    const el = picture.current!;
    let flick: Flick | null = null;
    let start = { x: 0, split: 0 };
    const down = (e: PointerEvent) => {
      if (e.button || !engine.current) return;
      el.setPointerCapture(e.pointerId);
      flick = new Flick();
      flick.add(e);
      const box = el.getBoundingClientRect();
      const line = s.current!.all.split;
      line.feel = feels.follow;
      const at = (e.clientX - box.left) / box.width;
      // Near the line you take hold of it. Anywhere else it comes to you.
      start = { x: e.clientX, split: Math.abs(at - line.x) < 0.06 ? line.x : at };
      s.current!.to({ split: start.split });
      el.dataset.held = "";
      tick();
    };
    const move = (e: PointerEvent) => {
      if (!flick) return;
      flick.add(e);
      const want = start.split + (e.clientX - start.x) / el.clientWidth;
      const over = want < 0 ? want : want > 1 ? want - 1 : 0;
      const line = s.current!.all.split;
      line.feel = { response: 0.12, damping: 1 };
      s.current!.to({ split: want - over + rubber(over, 0.12) });
    };
    const up = (e: PointerEvent) => {
      if (!flick) return;
      const v = flick.speed(e.timeStamp).x / el.clientWidth;
      flick = null;
      delete el.dataset.held;
      const line = s.current!.all.split;
      line.feel = feels.snap;
      s.current!.to({ split: Math.min(1, Math.max(0, line.to + project(v, 0.994))) }, { split: v });
    };
    el.addEventListener("pointerdown", down);
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerup", up);
    el.addEventListener("pointercancel", up);
    return () => {
      el.removeEventListener("pointerdown", down);
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerup", up);
      el.removeEventListener("pointercancel", up);
    };
  }, []);

  async function choose(i: number) {
    setLook(i);
    window.dispatchEvent(new CustomEvent("grade", { detail: i }));
    if (!engine.current) return;
    await engine.current.table(looks[i]!.table);
    s.current!.all.blend.set(0);
    s.current!.to({ blend: 1 });
  }

  return (
    <div ref={root} className="grade" data-ready={ready || undefined} style={{ "--split": START } as CSSProperties}>
      {name}
      <Block tilt={0} data-screen>
        <div ref={picture} className="grade-picture" style={{ aspectRatio: `${source.width} / ${source.height}` }}>
          <Image src={source.src} alt={say(source.alt)} width={source.width} height={source.height} sizes="100vw" preload draggable={false} />
          <canvas ref={canvas} aria-hidden="true" />
          <span className="grade-side" data-side="before">
            <T v={words.original} />
          </span>
          <span className="grade-side" data-side="after">
            <T v={words.matched} />
          </span>
          <span className="grade-line" aria-hidden="true">
            <i />
          </span>
          <input
            ref={range}
            type="range"
            className="sr-only"
            aria-label={say(words.compare)}
            min={0}
            max={100}
            defaultValue={START * 100}
            onChange={(e) => s.current?.to({ split: Number(e.target.value) / 100 })}
          />
        </div>
      </Block>
      <div className="grade-desk">
        <div className="grade-looks" role="group" aria-label={say(words.copy)}>
          <span>
            <T v={words.copy} />
          </span>
          {looks.map((item, i) => (
            <button key={item.id} type="button" aria-pressed={i === look} onClick={() => void choose(i)}>
              <Image src={item.src} alt="" width={640} height={360} sizes="(max-width: 760px) 30vw, 14vw" draggable={false} />
              <T v={item.name} />
            </button>
          ))}
        </div>
        <label className="grade-match">
          <span>
            <T v={words.strength} />
            <output>{match}%</output>
          </span>
          <input
            type="range"
            min={0}
            max={100}
            value={match}
            style={{ "--value": match } as CSSProperties}
            onChange={(e) => {
              setMatch(Number(e.target.value));
              s.current?.to({ match: Number(e.target.value) / 100 });
            }}
          />
        </label>
      </div>
      {way}
      <p className="grade-note">
        <T v={words.note} />
      </p>
    </div>
  );
}
