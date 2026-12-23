"use client";

import { useEffect, useRef, useState } from "react";
import { YELLOW, copy, objects, type Lang } from "@/content/objects";
import type { Mode, Scene } from "./scene";
import { createSfx, type Sfx } from "./sfx";
import "./stage.css";

const ids = objects.map((o) => o.id);

/** The first screen. React holds the words and the buttons; scene.ts holds everything that moves. */
export function Stage({ lang: first }: { lang: Lang }) {
  const [lang, setLang] = useState(first);
  const [ready, setReady] = useState(false);
  const [plain, setPlain] = useState(false);
  const [mode, setMode] = useState<Mode>("orbit");
  const [open, setOpen] = useState<number | null>(null);
  const [held, setHeld] = useState<number | null>(null);
  const [hits, setHits] = useState(0);
  const [sound, setSound] = useState(false);

  const main = useRef<HTMLElement>(null);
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
          ids,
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
    };
  }, []);

  useEffect(() => {
    document.documentElement.lang = lang;
    document.title = copy.title[lang];
    scene.current?.setHeadline();
  }, [lang, ready]);

  const color = objects[held ?? open ?? -1]?.color ?? YELLOW;
  useEffect(() => {
    if (scene.current) scene.current.setGround(color);
    else document.documentElement.style.setProperty("--ground", color);
  }, [color, ready]);

  useEffect(() => scene.current?.setMode(mode), [mode, ready]);

  const was = useRef<number | null>(null);
  useEffect(() => {
    scene.current?.open(open);
    if (open !== null) {
      sfx.current?.open();
      title.current?.focus({ preventScroll: true });
    } else if (was.current !== null) {
      sfx.current?.close();
      tags.current[was.current]?.focus({ preventScroll: true });
    }
    was.current = open;
  }, [open]);

  const step = (by: number) => setOpen((i) => (i === null ? i : (i + by + objects.length) % objects.length));
  useEffect(() => {
    if (open === null) return;
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(null);
      if (e.key === "ArrowRight") step(1);
      if (e.key === "ArrowLeft") step(-1);
    };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [open]);

  const swap = () => {
    const next: Lang = lang === "id" ? "en" : "id";
    window.history.replaceState(null, "", next === "id" ? "/" : "/en");
    setLang(next);
  };

  const thing = open === null ? null : objects[open]!;
  const count = hits === 0 ? copy.hint[lang] : copy.hits[lang][hits === 1 ? 0 : 1].replace("{n}", String(hits));

  return (
    <main ref={main} className="stage" data-ready={ready || undefined} data-plain={plain || undefined} data-mode={mode} data-open={thing ? "" : undefined}>
      <div className="scene">
        <canvas ref={canvas} aria-hidden="true" />
      </div>

      <header className="bar">
        <p>Evans Kano</p>
        <div>
          <button
            type="button"
            aria-pressed={sound}
            onClick={() => {
              sfx.current?.set(!sound);
              setSound(!sound);
            }}
          >
            {copy.sound[sound ? "on" : "off"][lang]}
          </button>
          <button type="button" lang={lang === "id" ? "en" : "id"} onClick={swap}>
            {lang === "id" ? "English" : "Indonesia"}
          </button>
        </div>
      </header>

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
        <p aria-live="polite">{count}</p>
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
            {thing.link ? (
              <a className="btn" href={thing.link.href} target="_blank" rel="noreferrer">
                {thing.link.label[lang]}
              </a>
            ) : null}
            <button type="button" className="btn btn-line" onClick={() => setOpen(null)}>
              {copy.close[lang]}
            </button>
            <span className="panel-nav">
              <button type="button" className="btn btn-line btn-round" aria-label={copy.previous[lang]} onClick={() => step(-1)}>
                <Arrow left />
              </button>
              <button type="button" className="btn btn-line btn-round" aria-label={copy.next[lang]} onClick={() => step(1)}>
                <Arrow />
              </button>
            </span>
          </div>
        </section>
      ) : null}
    </main>
  );
}

const Arrow = ({ left = false }) => (
  <svg viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d={left ? "M13 8H3m4-4L3 8l4 4" : "M3 8h10M9 4l4 4-4 4"} />
  </svg>
);
