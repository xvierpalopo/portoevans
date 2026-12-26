"use client";

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { Bar } from "@/components/bar";
import { Vanvan } from "@/components/curtain";
import { Lit } from "@/components/lit";
import { Out, T, useSay, useSite } from "@/components/site";
import type { Both } from "@/content/both";
import { filmSound } from "@/lib/sound";

type Props = { game: string; name: Both; ask: Both; load: Both; newTab: Both; full: Both };

/** A game that says nothing about itself, for example because it can’t start here, is shown this long after its page arrived. */
const SILENT = 5_000;
const SLOW = 9_000;
/** Nobody waits longer than this. The game has a loading screen of its own. */
const ENOUGH = 30_000;
/** He reaches the end of his line before the set opens. */
const LAST_STEP = 650;

/** The same set twice, on the page and in the window of the game, so that after a yes only the words change and he starts to walk. */
const Stage = ({ name, part, top, children }: { name: ReactNode; part: number; top?: ReactNode; children: ReactNode }) => (
  <Lit as="div" tone="arena" lamp={["50%", "-6%"]} className="arena-stage" style={{ "--part": part } as CSSProperties}>
    {top}
    <div className="waiting">
      {name}
      <Vanvan />
      <span className="waiting-line" />
      <div className="waiting-say">{children}</div>
    </div>
  </Lit>
);

/** Asks, and only after a yes downloads anything. He walks as far as the game has really loaded, then it opens. */
export function ArenaPlay({ game, name, ask, load, newTab, full }: Props) {
  const say = useSay();
  const { words } = useSite();
  const sheet = useRef<HTMLDialogElement>(null);
  const room = useRef<HTMLDivElement>(null);
  const frame = useRef<HTMLIFrameElement>(null);
  const silent = useRef<ReturnType<typeof setTimeout>>(undefined);
  /** The game may speak before its page counts as loaded. Then the silence timer must never start. */
  const heard = useRef(false);
  const [state, setState] = useState<"ask" | "load" | "play">("ask");
  const [part, setPart] = useState(0);
  const [slow, setSlow] = useState(false);
  const [canFill, setCanFill] = useState(false);
  const away = state !== "ask";
  useEffect(() => setCanFill(document.fullscreenEnabled), []);
  // The game has its own music, so the song waits.
  useEffect(() => (away ? filmSound() : undefined), [away]);

  useEffect(() => {
    if (state !== "load") return;
    const done = () => {
      setPart(1);
      last = setTimeout(() => setState("play"), LAST_STEP);
    };
    let last: ReturnType<typeof setTimeout> | undefined;
    const hear = ({ source, origin, data }: MessageEvent) => {
      const far: unknown = data?.pacil;
      if (source !== frame.current?.contentWindow || origin !== new URL(game).origin || typeof far !== "number") return;
      heard.current = true;
      clearTimeout(silent.current);
      if (far < 1) setPart((now) => Math.max(now, Math.min(0.94, far)));
      else if (!last) done();
    };
    const late = setTimeout(() => setSlow(true), SLOW);
    const enough = setTimeout(done, ENOUGH);
    window.addEventListener("message", hear);
    return () => {
      window.removeEventListener("message", hear);
      for (const timer of [late, enough, last, silent.current]) clearTimeout(timer);
    };
  }, [state, game]);
  // The keys belong to the game from the moment it can be seen.
  useEffect(() => {
    if (state === "play") frame.current?.focus();
  }, [state]);

  const open = () => {
    heard.current = false;
    setPart(0.04);
    setSlow(false);
    setState("load");
    // He must not move when the page turns into the window, so the window leaves the same room for a bar.
    sheet.current?.style.setProperty("--bar-room", `${document.querySelector(".arena-stage > .bar")?.getBoundingClientRect().height ?? 0}px`);
    sheet.current?.showModal();
  };
  const close = () => {
    if (document.fullscreenElement) void document.exitFullscreen();
    setState("ask");
  };

  return (
    <>
      <Stage
        part={0}
        top={<Bar />}
        name={
          <h1 className="arena-name">
            <T v={name} />
          </h1>
        }
      >
        <p className="h3">
          <T v={ask} />
        </p>
        <div className="row">
          <button type="button" className="btn btn-key" data-sound="open" onClick={open}>
            <T v={load} />
          </button>
          <Out className="btn btn-line" href={game}>
            <T v={newTab} />
          </Out>
        </div>
      </Stage>

      <dialog ref={sheet} className="arena-sheet" aria-label={say(name)} onClose={close}>
        <div className="arena-bar">
          <strong>
            <T v={name} />
          </strong>
          {canFill && state === "play" ? (
            <button type="button" onClick={() => void room.current?.requestFullscreen().catch(() => {})}>
              <T v={full} />
            </button>
          ) : null}
          <button type="button" data-sound="close" onClick={() => sheet.current?.close()}>
            <T v={words.close} />
          </button>
        </div>
        <div ref={room} className="arena-room">
          {away ? (
            <iframe
              ref={frame}
              src={game}
              title={say(name)}
              allow="fullscreen; gamepad; autoplay; web-share"
              loading="lazy"
              onLoad={() => {
                if (!heard.current) silent.current = setTimeout(() => setState((now) => (now === "load" ? "play" : now)), SILENT);
              }}
            />
          ) : null}
        </div>
        <div className="arena-wait" data-open={state === "play" || undefined}>
          <Stage
            part={part}
            name={
              <p className="arena-name">
                <T v={name} />
              </p>
            }
          >
            <p className="h3" role="status">
              <T v={slow ? words.slow : words.wait} />
            </p>
          </Stage>
        </div>
      </dialog>
    </>
  );
}
