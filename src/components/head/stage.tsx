"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { Bar } from "@/components/bar";
import { Arrow } from "@/components/media";
import { Go, Out, useSite } from "@/components/site";
import type { HeroCopy, HeroObject } from "@/content/objects";
import { hold } from "@/lib/ready";
import { hidden } from "@/lib/routes";
import { REDUCED } from "@/lib/use-media";
import { usePager } from "./pager";
import type { Mode, Scene } from "./scene";
import { sfx } from "./sfx";
import "./stage.css";

type Props = { objects: HeroObject[]; copy: HeroCopy; ground: string; next: string };

/** The first screen. React holds the words and the buttons; scene.ts holds everything that moves. */
export function Stage({ objects, copy, ground, next }: Props) {
  const { lang } = useSite();
  const [ready, setReady] = useState(false);
  const [plain, setPlain] = useState(false);
  const [mode, setMode] = useState<Mode>("orbit");
  const [open, setOpen] = useState<number | null>(null);
  const [held, setHeld] = useState<number | null>(null);
  const [hits, setHits] = useState(0);

  const count = objects.length;
  const step = useCallback((by: number) => setOpen((i) => (i === null ? i : (i + by + count) % count)), [count]);

  const canvas = useRef<HTMLCanvasElement>(null);
  const headline = useRef<HTMLHeadingElement>(null);
  const intro = useRef<HTMLParagraphElement>(null);
  const tags = useRef<(HTMLButtonElement | null)[]>([]);
  const title = useRef<HTMLHeadingElement>(null);
  const scene = useRef<Scene | null>(null);
  const colors = useRef({ at: ground, next: ground, previous: ground });
  const pager = usePager(step, (x, width) => {
    const { at, next, previous } = colors.current;
    scene.current?.slide(x);
    scene.current?.setGround(at, x < 0 ? next : previous, Math.min(0.6, Math.abs(x) / width));
  });

  // A layout effect, because leaving has to stop the scene before React takes the buttons away.
  useLayoutEffect(() => {
    const still = window.matchMedia(REDUCED).matches;
    let gone = false;
    if (still) setMode("tidy");
    hold(
      import("./scene").then(({ mountScene }) =>
        mountScene({
          canvas: canvas.current!,
          headline: headline.current!,
          intro: intro.current!,
          ids: objects.map((o) => o.id),
          tags: tags.current as HTMLButtonElement[],
          sfx,
          still,
          onHold: setHeld,
          onOpen: setOpen,
          onHit: () => setHits((n) => n + 1),
          onPull: (dx) => pager.pull(dx),
          onRelease: (speed) => pager.release(speed),
          onGround: (color) => document.documentElement.style.setProperty("--ground", color),
        }),
      ),
    )
      .then((made) => {
        if (gone) return made.destroy();
        scene.current = made;
        setReady(true);
      })
      // Without WebGL the same eight things stay on the page as a plain list.
      .catch((error: unknown) => {
        console.warn("The 3D scene could not start.", error);
        if (!gone) setPlain(true);
      });
    return () => {
      gone = true;
      scene.current?.destroy();
      scene.current = null;
      document.documentElement.style.removeProperty("--ground");
    };
  }, [objects, pager]);

  useEffect(() => {
    scene.current?.setHeadline();
  }, [lang, ready]);

  const color = objects[held ?? open ?? -1]?.color ?? ground;
  useLayoutEffect(() => {
    const near = (by: number) => (open === null ? color : objects[(open + by + count) % count]!.color);
    colors.current = { at: color, next: near(1), previous: near(-1) };
  }, [color, open, objects, count]);
  useEffect(() => {
    if (scene.current) scene.current.setGround(color);
    else document.documentElement.style.setProperty("--ground", color);
  }, [color, ready]);

  useEffect(() => scene.current?.setMode(mode), [mode, ready]);

  const was = useRef<number | null>(null);
  // The object, its words and its buttons change in the same frame.
  useLayoutEffect(() => {
    const before = was.current;
    was.current = open;
    if (open === before) return;
    scene.current?.open(open, pager.way());
    if (open === null) {
      pager.rest();
      sfx.close();
      tags.current[before!]?.focus({ preventScroll: true });
    } else if (before === null) {
      sfx.open();
      title.current?.focus({ preventScroll: true });
    } else {
      sfx.page(pager.way());
      pager.arrive();
    }
  }, [open, pager]);

  useEffect(() => {
    if (open === null) return;
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(null);
      if (e.key === "ArrowRight") pager.go(1);
      if (e.key === "ArrowLeft") pager.go(-1);
    };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [open, pager]);

  const thing = open === null ? null : objects[open]!;
  const status = hits === 0 ? copy.hint[lang] : copy.hits[lang][hits === 1 ? 0 : 1].replace("{n}", String(hits));

  return (
    <>
    <section className="stage" data-ready={ready || undefined} data-plain={plain || undefined} data-mode={mode} data-open={thing ? "" : undefined}>
      <div className="scene">
        <canvas ref={canvas} aria-hidden="true" />
      </div>

      <Bar />

      <h1 ref={headline} className="quote" data-lang={lang}>
        {copy.quote[lang].map((line) => (
          <span key={line}>{line} </span>
        ))}
      </h1>
      <p ref={intro} className="intro">
        {copy.intro[lang]}
      </p>

      <ul className="tags" aria-label={copy.list[lang]}>
        {objects.map((o, i) => (
          <li key={o.id}>
            <button
              type="button"
              ref={(node) => {
                tags.current[i] = node;
              }}
              tabIndex={thing ? -1 : 0}
              onFocus={() => scene.current?.face(i)}
              onClick={() => setOpen(i)}
            >
              {o.name[lang]}
            </button>
          </li>
        ))}
      </ul>

      <div className="foot">
        <p aria-live="polite">{status}</p>
        <button type="button" className="btn btn-line" onClick={() => setMode(mode === "orbit" ? "tidy" : "orbit")}>
          {copy[mode === "orbit" ? "tidy" : "orbit"][lang]}
        </button>
      </div>

      {thing ? (
        <section className="panel" aria-labelledby="thing" aria-live="polite" {...pager.touch}>
          <div key={thing.id} ref={pager.words} className="panel-words">
            <div className="panel-text">
              <h2 id="thing" ref={title} tabIndex={-1}>
                {thing.name[lang]}
              </h2>
              <p className="lead">{thing.line[lang]}</p>
              <p>{thing.detail[lang]}</p>
            </div>
            {thing.link || !hidden.has(thing.page.to) ? (
              <div className="panel-do">
                {hidden.has(thing.page.to) ? null : (
                  <Go className="btn" to={thing.page.to} slug={thing.page.slug} spot={() => scene.current?.spot()}>
                    {thing.page.label[lang]}
                  </Go>
                )}
                {thing.link ? (
                  <Out className="btn btn-line" href={thing.link.href}>
                    {thing.link.label[lang]}
                  </Out>
                ) : null}
              </div>
            ) : null}
          </div>
          <div className="panel-nav">
            <button type="button" className="btn btn-line btn-round" aria-label={copy.previous[lang]} onClick={() => pager.go(-1)}>
              <Arrow to="left" />
            </button>
            <button type="button" className="btn btn-line btn-round" aria-label={copy.next[lang]} onClick={() => pager.go(1)}>
              <Arrow />
            </button>
            <button type="button" className="btn btn-line" onClick={() => setOpen(null)}>
              {copy.close[lang]}
            </button>
          </div>
        </section>
      ) : null}
    </section>
    <a
      className="below"
      href={next}
      onClick={(event) => {
        event.preventDefault();
        document.querySelector(next)?.scrollIntoView({ behavior: window.matchMedia(REDUCED).matches ? "auto" : "smooth" });
      }}
    >
      {copy.below[lang]}
      <Arrow to="down" />
    </a>
    </>
  );
}
