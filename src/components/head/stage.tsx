"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Bar } from "@/components/bar";
import { Arrow } from "@/components/media";
import { Go, Out, useSite } from "@/components/site";
import type { HeroCopy, HeroObject } from "@/content/objects";
import type { Mode, Scene } from "./scene";
import { createSfx, type Sfx } from "./sfx";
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
  const [sound, setSound] = useState(false);

  const canvas = useRef<HTMLCanvasElement>(null);
  const headline = useRef<HTMLHeadingElement>(null);
  const intro = useRef<HTMLParagraphElement>(null);
  const tags = useRef<(HTMLButtonElement | null)[]>([]);
  const title = useRef<HTMLHeadingElement>(null);
  const scene = useRef<Scene | null>(null);
  const sfx = useRef<Sfx | null>(null);

  useEffect(() => {
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const sounds = (sfx.current = createSfx());
    let gone = false;
    if (still) setMode("tidy");
    import("./scene")
      .then(({ mountScene }) =>
        mountScene({
          canvas: canvas.current!,
          headline: headline.current!,
          intro: intro.current!,
          ids: objects.map((o) => o.id),
          tags: tags.current as HTMLButtonElement[],
          sfx: sounds,
          still,
          onHold: setHeld,
          onOpen: setOpen,
          onHit: () => setHits((n) => n + 1),
          onGround: (color) => document.documentElement.style.setProperty("--ground", color),
        }),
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
      sounds.destroy();
      document.documentElement.style.removeProperty("--ground");
    };
  }, [objects]);

  useEffect(() => {
    scene.current?.setHeadline();
  }, [lang, ready]);

  const color = objects[held ?? open ?? -1]?.color ?? ground;
  useEffect(() => {
    if (scene.current) scene.current.setGround(color);
    else document.documentElement.style.setProperty("--ground", color);
  }, [color, ready]);

  useEffect(() => scene.current?.setMode(mode), [mode, ready]);

  const was = useRef<number | null>(null);
  const way = useRef(1);
  useEffect(() => {
    scene.current?.open(open, way.current);
    if (open !== null) {
      sfx.current?.open();
      title.current?.focus({ preventScroll: true });
    } else if (was.current !== null) {
      sfx.current?.close();
      tags.current[was.current]?.focus({ preventScroll: true });
    }
    was.current = open;
  }, [open]);

  const count = objects.length;
  const step = useCallback(
    (by: number) => {
      way.current = by;
      setOpen((i) => (i === null ? i : (i + by + count) % count));
    },
    [count],
  );
  useEffect(() => {
    if (open === null) return;
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(null);
      if (e.key === "ArrowRight") step(1);
      if (e.key === "ArrowLeft") step(-1);
    };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [open, step]);

  const thing = open === null ? null : objects[open]!;
  const status = hits === 0 ? copy.hint[lang] : copy.hits[lang][hits === 1 ? 0 : 1].replace("{n}", String(hits));

  return (
    <>
    <section className="stage" data-ready={ready || undefined} data-plain={plain || undefined} data-mode={mode} data-open={thing ? "" : undefined}>
      <div className="scene">
        <canvas ref={canvas} aria-hidden="true" />
      </div>

      <Bar>
        <button
          type="button"
          className="bar-sound"
          aria-pressed={sound}
          aria-label={copy.sound[sound ? "on" : "off"][lang]}
          onClick={() => {
            sfx.current?.set(!sound);
            setSound(!sound);
          }}
        >
          <Speaker on={sound} />
        </button>
      </Bar>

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
        <section className="panel" aria-labelledby="thing">
          <div key={thing.id} className="panel-text">
            <h2 id="thing" ref={title} tabIndex={-1}>
              {thing.name[lang]}
            </h2>
            <p className="lead">{thing.line[lang]}</p>
            <p>{thing.detail[lang]}</p>
          </div>
          <div className="panel-do">
            <Go className="btn" to={thing.page.to} slug={thing.page.slug}>
              {thing.page.label[lang]}
            </Go>
            {thing.link ? (
              <Out className="btn btn-line" href={thing.link.href}>
                {thing.link.label[lang]}
              </Out>
            ) : null}
          </div>
          <div className="panel-nav">
            <button type="button" className="btn btn-line btn-round" aria-label={copy.previous[lang]} onClick={() => step(-1)}>
              <Arrow to="left" />
            </button>
            <button type="button" className="btn btn-line btn-round" aria-label={copy.next[lang]} onClick={() => step(1)}>
              <Arrow />
            </button>
            <button type="button" className="btn btn-line" onClick={() => setOpen(null)}>
              {copy.close[lang]}
            </button>
          </div>
        </section>
      ) : null}
    </section>
    <a className="below" href={next}>
      {copy.below[lang]}
      <Arrow to="down" />
    </a>
    </>
  );
}

const Speaker = ({ on }: { on: boolean }) => (
  <svg viewBox="0 0 20 20" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M3 7.8v4.4h2.8L10 15.6V4.4L5.8 7.8Z" fill="currentColor" />
    <path d={on ? "M13 7.4a3.7 3.7 0 0 1 0 5.2M15.3 5a7 7 0 0 1 0 10" : "m13.4 8 4 4m0-4-4 4"} />
  </svg>
);
