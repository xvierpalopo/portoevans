"use client";

import { useSyncExternalStore } from "react";

/**
 * One sound desk for the whole site: music and small effects behind a single button. It lives outside React, so it
 * keeps playing from page to page. Nothing is created until the visitor turns sound on.
 */
type Desk = { ctx: AudioContext; out: GainNode; music: GainNode; dip: GainNode };
let desk: Desk | null = null;
let on = false;
let loaded = false;
let sleep = 0;
const listeners = new Set<() => void>();
/** Films that can be heard right now. The music waits for them. */
const films = new Set<Element>();
const KEEP = "sound";
/** Written by tools/bed/build.mjs. The file holds a bit more than one round, so the loop never lands on its edges. */
const BED = { src: "/assets/audio/bed.m4a", from: 0.15, length: 57.6 };
/** Under the quietest effect. */
const LOUD = 0.6;

const session = () => (navigator as { audioSession?: { type: string } }).audioSession;

function build(): Desk {
  const ctx = new AudioContext({ latencyHint: "interactive" });
  const out = ctx.createGain();
  const music = ctx.createGain();
  const dip = ctx.createGain();
  music.gain.value = 0;
  music.connect(dip).connect(out).connect(ctx.destination);
  document.addEventListener("visibilitychange", level);
  // After a phone call iOS leaves the sound paused. The next tap wakes it.
  window.addEventListener("pointerup", () => on && !document.hidden && ctx.state !== "running" && void ctx.resume());
  for (const type of ["play", "pause", "ended", "volumechange", "emptied"]) document.addEventListener(type, hear, true);
  fetch(BED.src)
    .then((file) => file.arrayBuffer())
    .then((data) => ctx.decodeAudioData(data))
    .then((buffer) => {
      const bed = new AudioBufferSourceNode(ctx, { buffer, loop: true, loopStart: BED.from, loopEnd: BED.from + BED.length });
      bed.connect(music);
      bed.start(0, BED.from);
      loaded = true;
      level();
    })
    // Without the music the effects still work.
    .catch((error: unknown) => console.warn("The music could not start.", error));
  return { ctx, out, music, dip };
}

/** Moves the music to where it should be, never in a jump. */
function level() {
  if (!desk) return;
  const { ctx, out, music } = desk;
  const awake = on && !document.hidden;
  const play = awake && loaded && !films.size;
  window.clearTimeout(sleep);
  if (awake) void ctx.resume();
  // Quiet when the phone is on silent, and it leaves the visitor’s own music alone. A film needs the normal rules back.
  const audio = session();
  if (audio) audio.type = play ? "ambient" : "auto";
  const t = ctx.currentTime;
  music.gain.cancelScheduledValues(t);
  music.gain.setTargetAtTime(play ? LOUD : 0, t, play ? 0.9 : 0.18);
  out.gain.cancelScheduledValues(t);
  out.gain.setTargetAtTime(awake ? 1 : 0, t, awake ? 0.03 : 0.12);
  if (!awake) sleep = window.setTimeout(() => void ctx.suspend(), document.hidden ? 400 : 900);
}

export function setSound(next: boolean) {
  on = next;
  desk ??= next ? build() : null;
  level();
  try {
    if (next) sessionStorage.setItem(KEEP, "1");
    else sessionStorage.removeItem(KEEP);
  } catch {
    // Private windows can refuse storage. The button still works.
  }
  listeners.forEach((tell) => tell());
}

/** Someone who already turned it on and then reloaded gets it back with their first tap. */
export function resumeSound(button: string) {
  try {
    if (on || !sessionStorage.getItem(KEEP)) return () => {};
  } catch {
    return () => {};
  }
  const tap = (e: Event) => {
    window.removeEventListener("click", tap, true);
    if (!on && !(e.target as Element).closest?.(button)) setSound(true);
  };
  window.addEventListener("click", tap, true);
  return () => window.removeEventListener("click", tap, true);
}

/** Where effects are played, or nothing while sound is off. The music steps back for a moment. */
export function mixer() {
  if (!on || !desk || document.hidden) return null;
  const { ctx, out, dip } = desk;
  const t = ctx.currentTime;
  dip.gain.cancelScheduledValues(t);
  dip.gain.setTargetAtTime(0.45, t, 0.02);
  dip.gain.setTargetAtTime(1, t + 0.28, 0.4);
  return { ctx, out };
}

let watch = 0;
/** Says whether this film can be heard. */
export function setFilm(film: Element, loud: boolean) {
  const before = films.size;
  if (loud) films.add(film);
  else films.delete(film);
  if (films.size === before) return;
  level();
  window.clearInterval(watch);
  // A film that was taken off the page cannot tell us it stopped.
  if (films.size) watch = window.setInterval(() => films.forEach((f) => f.isConnected || setFilm(f, false)), 500);
}
function hear({ target }: Event) {
  if (target instanceof HTMLVideoElement) setFilm(target, !target.paused && !target.muted && target.volume > 0);
}

const subscribe = (tell: () => void) => {
  listeners.add(tell);
  return () => listeners.delete(tell);
};
export const useSound = () =>
  useSyncExternalStore(
    subscribe,
    () => on,
    () => false,
  );
