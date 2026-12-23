"use client";

import { useEffect, useRef, useState, useSyncExternalStore, type CSSProperties, type PointerEvent } from "react";
import { T, useSay } from "@/components/site";
import type { sing } from "@/content/demos";
import { REDUCED, useMedia } from "@/lib/use-media";

const noVoices: SpeechSynthesisVoice[] = [];
let voices = noVoices;
/** Browsers load their voices late, and some never have one for a language. */
function subscribe(notify: () => void) {
  const synth = window.speechSynthesis;
  if (!synth) return () => {};
  const read = () => {
    voices = synth.getVoices();
    notify();
  };
  read();
  synth.addEventListener?.("voiceschanged", read);
  return () => synth.removeEventListener?.("voiceschanged", read);
}

/** Bahasa Dugong in one gesture: slide a finger along a line you can’t read, and it turns into one you can. */
export function Sing({ words: copy }: { words: typeof sing }) {
  const say = useSay();
  const { phrases } = copy;
  const line = useRef<HTMLDivElement>(null);
  const raf = useRef(0);
  const at = useRef(0);
  const [index, setIndex] = useState(0);
  const [beat, setBeat] = useState(0);
  const reduced = useMedia(REDUCED);
  const available = useSyncExternalStore(subscribe, () => voices, () => noVoices);
  const phrase = phrases[index]!;
  const words = phrase.read.split(" ");
  const voice = available.find((item) => item.lang.replace("_", "-").startsWith(phrase.code.slice(0, 2)));

  function put(value: number) {
    at.current = value;
    line.current?.style.setProperty("--at", String(value));
    setBeat(Math.min(words.length, Math.floor(value * words.length + 0.35)));
  }

  function sweep(to: number, seconds: number) {
    cancelAnimationFrame(raf.current);
    if (reduced) return put(to);
    const from = at.current;
    const start = performance.now();
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / (seconds * 1000));
      put(from + (to - from) * t);
      if (t < 1) raf.current = requestAnimationFrame(tick);
    };
    raf.current = requestAnimationFrame(tick);
  }

  // Shows the trick once, the first time the line is on screen.
  useEffect(() => {
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return;
        io.disconnect();
        sweep(1, 1.8);
      },
      { threshold: 0.8 },
    );
    io.observe(line.current!);
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf.current);
      window.speechSynthesis?.cancel();
    };
  }, []);

  const follow = (event: PointerEvent<HTMLDivElement>) => {
    cancelAnimationFrame(raf.current);
    const box = event.currentTarget.getBoundingClientRect();
    put(Math.min(1, Math.max(0, (event.clientX - box.left) / box.width)));
  };

  function choose(next: number) {
    window.speechSynthesis?.cancel();
    setIndex(next);
    put(0);
    sweep(1, 1.6);
  }

  function hear() {
    const synth = window.speechSynthesis;
    synth.cancel();
    const speech = new SpeechSynthesisUtterance(phrase.text);
    speech.voice = voice ?? null;
    speech.lang = phrase.code;
    speech.rate = 0.75;
    put(0);
    speech.onstart = () => sweep(1, 0.5 + words.length * 0.42);
    synth.speak(speech);
  }

  return (
    <div className="demo sing">
      <div className="chips" role="group" aria-label={say(copy.languages)}>
        {phrases.map((item, i) => (
          <button key={item.code} type="button" className="chip" aria-pressed={i === index} onClick={() => choose(i)}>
            <T v={item.language} />
          </button>
        ))}
      </div>
      <div
        ref={line}
        className="sing-line"
        style={{ "--long": Math.max(phrase.read.length, phrase.text.length) } as CSSProperties}
        onPointerDown={(event) => {
          event.currentTarget.setPointerCapture(event.pointerId);
          follow(event);
        }}
        onPointerMove={(event) => event.currentTarget.hasPointerCapture(event.pointerId) && follow(event)}
      >
        <span className="sing-ball" aria-hidden="true" />
        <span className="sing-text" lang={phrase.code}>
          {phrase.text}
        </span>{" "}
        <span className="sing-read" lang="id">
          {words.map((word, i) => (
            <span key={`${word}-${i}`} data-sung={i < beat || undefined}>
              {word}{" "}
            </span>
          ))}
        </span>
      </div>
      <div className="sing-foot">
        <p>
          <T v={copy.means} />: <strong>{say(phrase.means)}</strong>
        </p>
        {voice ? (
          <button type="button" className="btn btn-line" onClick={hear}>
            <T v={copy.hear} />
          </button>
        ) : null}
      </div>
    </div>
  );
}
