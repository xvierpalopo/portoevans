"use client";

import { useSyncExternalStore } from "react";
// Written by tools/bed/build.mjs, together with the two sound files it describes.
import sheet from "../../public/assets/audio/sound.json";

/**
 * One sound desk for the whole site: music and small effects behind a single button. It lives outside React, so it
 * keeps playing from page to page. Nothing is made or downloaded until the visitor turns sound on, and until then
 * every function here returns at once.
 *
 * Links and buttons need no wiring. `data-sound="light"` on one plays that sound when it is clicked, `data-sound="none"`
 * keeps it quiet, and `data-sound` alone lets something else feel like a button.
 */
export type SoundName = keyof typeof sheet.effects.names;
/** `speed` from 0 to 1 is how hard or fast it was, `pan` from -1 to 1 where, `pitch` in semitones. */
export type Play = { speed?: number; pan?: number; pitch?: number };

type Desk = { ctx: AudioContext; out: GainNode; fx: GainNode; music: GainNode; ear: AnalyserNode; bins: Uint8Array<ArrayBuffer>; effects?: AudioBuffer; shift: number };
let desk: Desk | null = null;
let on = false;
let sleep = 0;
const listeners = new Set<() => void>();
/** Films that can be heard right now. The music waits for them. */
const films = new Set<object>();
const KEEP = "sound";
const clamp = (v: number, low = 0, high = 1) => Math.min(high, Math.max(low, v));

function build(): Desk {
  const ctx = new AudioContext({ latencyHint: "interactive" });
  const out = ctx.createGain();
  const fx = ctx.createGain();
  const music = new GainNode(ctx, { gain: 0 });
  const ear = new AnalyserNode(ctx, { fftSize: 512, smoothingTimeConstant: 0.72, minDecibels: -78, maxDecibels: -30 });
  fx.connect(out);
  music.connect(out);
  out.connect(ctx.destination);
  out.connect(ear);
  const made: Desk = { ctx, out, fx, music, ear, bins: new Uint8Array(ear.frequencyBinCount), shift: 0 };

  const load = async (src: string) => ctx.decodeAudioData(await (await fetch(src)).arrayBuffer());
  const asked = performance.now();
  load(sheet.effects.src)
    .then((buffer) => {
      // Browsers disagree about the silence an encoder adds in front. The file starts with a click, and where that
      // landed says how far everything has moved.
      const side = buffer.getChannelData(0);
      const first = side.findIndex((v) => Math.abs(v) > 0.2);
      made.shift = first < 0 ? 0 : first / buffer.sampleRate - sheet.effects.mark;
      made.effects = buffer;
      if (performance.now() - asked < 2000) play("on");
    })
    .catch((error: unknown) => console.warn("The effects could not load.", error));
  load(sheet.bed.src)
    .then((buffer) => {
      const { from, length } = sheet.bed;
      // The file goes on a little past both ends. Blending the last moment into what comes before the start hides the join.
      const n = Math.round(0.06 * buffer.sampleRate);
      const [a, b] = [from, from + length].map((at) => Math.round(at * buffer.sampleRate) - n) as [number, number];
      for (const side of [buffer.getChannelData(0), buffer.getChannelData(1)]) for (let i = 0; i < n; i++) side[b + i]! += ((side[a + i]! - side[b + i]!) * (i + 1)) / n;
      const bed = new AudioBufferSourceNode(ctx, { buffer, loop: true, loopStart: from, loopEnd: from + length });
      bed.connect(music);
      bed.start(0, from);
      settle();
    })
    .catch((error: unknown) => console.warn("The music could not load.", error));

  document.addEventListener("visibilitychange", settle);
  window.addEventListener("pageshow", settle);
  // A phone call pauses everything. It comes back by itself when iOS allows it, and otherwise with the next tap.
  ctx.addEventListener("statechange", () => on && ctx.state !== "running" && wake());
  window.addEventListener("pointerup", () => ctx.state !== "running" && wake());
  for (const type of ["play", "pause", "ended", "volumechange", "emptied"]) document.addEventListener(type, hear, true);
  document.querySelectorAll("video").forEach((film) => hear({ target: film }));
  feel();
  return made;
}

function wake() {
  if (!on || !desk || document.hidden) return;
  const { ctx } = desk;
  const then = ctx.currentTime;
  // Refused without a tap. The next one tries again.
  ctx.resume().catch(() => {});
  // Now and then iOS says it is running while its clock stands still. Off and on again helps.
  window.setTimeout(() => {
    if (on && !document.hidden && ctx.state === "running" && ctx.currentTime === then) ctx.suspend().then(() => ctx.resume(), () => {});
  }, 400);
}

/** Moves every level to where it should be, never in a jump. */
function settle() {
  if (!desk) return;
  const { ctx, out, fx, music } = desk;
  const awake = on && !document.hidden;
  window.clearTimeout(sleep);
  // Someone who presses a sound button wants to hear it, also with the switch on the side of an iPhone set to silent.
  const session = (navigator as { audioSession?: { type: string } }).audioSession;
  if (session) session.type = awake ? "playback" : "auto";
  if (awake) wake();
  const t = ctx.currentTime;
  const glideTo = (gain: AudioParam, value: number, at: number, pace: number) => {
    gain.cancelScheduledValues(t);
    gain.setTargetAtTime(value, at, pace);
  };
  // In over a second and a half. Under a film it leaves, because two pieces of music at once are noise.
  const play = awake && !films.size;
  glideTo(music.gain, play ? 1 : 0, t, play ? 0.5 : 0.14);
  glideTo(fx.gain, films.size ? 0.5 : 1, t, 0.1);
  // Switched off by hand, the last click may still be heard.
  glideTo(out.gain, awake ? 1 : 0, t + (on || document.hidden ? 0 : 0.4), awake ? 0.03 : 0.06);
  if (!awake) sleep = window.setTimeout(() => ctx.suspend().catch(() => {}), document.hidden ? 350 : 900);
}

export function setSound(next: boolean, quiet = false) {
  if (next === on) return;
  if (!next) play("off");
  on = next;
  const first = !desk;
  if (next) desk ??= build();
  settle();
  // The very first time it plays as soon as it is here, in `build`.
  if (next && !first && !quiet) desk!.ctx.resume().then(() => play("on"), () => {});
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
    if (!on && !(e.target as Element).closest?.(button)) setSound(true, true);
  };
  window.addEventListener("click", tap, true);
  return () => window.removeEventListener("click", tap, true);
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

// ---- effects ----

/** The shortest time between two of the same, in milliseconds. */
const GAPS: Partial<Record<SoundName, number>> = { hover: 70, tick: 34, swipe: 150, open: 300, close: 300, left: 250, right: 250, shutter: 180, end: 200 };
/** These play a note, so they may not wander out of tune with the music. */
const TUNED = new Set<SoundName>(["open", "close", "language", "on", "off", "glass"]);
const last = new Map<SoundName, { at: number; take: number }>();
let voices = 0;

export function play(name: SoundName, { speed = 1, pan = 0, pitch = 0 }: Play = {}) {
  if (!on || !desk?.effects || document.hidden || desk.ctx.state !== "running") return;
  const { ctx, fx, effects, shift } = desk;
  const before = last.get(name);
  const now = performance.now();
  if (voices > 11 || (before && now - before.at < (GAPS[name] ?? 45))) return;
  const takes = sheet.effects.names[name];
  let take = Math.floor(Math.random() * takes.length);
  if (take === before?.take) take = (take + 1) % takes.length;
  last.set(name, { at: now, take });

  const force = clamp(speed);
  const wander = (Math.random() - 0.5) * (TUNED.has(name) ? 0.06 : 0.6);
  // A faster swipe is a shorter one.
  const playbackRate = 2 ** ((pitch + wander) / 12) * (name === "swipe" ? 0.78 + 0.4 * force : 1);
  const source = new AudioBufferSourceNode(ctx, { buffer: effects, playbackRate });
  const gain = new GainNode(ctx, { gain: (0.2 + 0.8 * force) * 10 ** ((Math.random() - 0.5) * 0.12) });
  const side = new StereoPannerNode(ctx, { pan: clamp(pan, -1, 1) });
  // Something that lands softly is duller, not just quieter.
  if (force < 1) source.connect(new BiquadFilterNode(ctx, { type: "lowpass", frequency: 800 * 18 ** force, Q: 0.4 })).connect(gain);
  else source.connect(gain);
  gain.connect(side).connect(fx);
  voices++;
  source.onended = () => voices--;
  const [at, length] = takes[take] as [number, number];
  source.start(0, at + shift, length);
}

let air: { gain: AudioParam; tone: AudioParam; pan: AudioParam } | null = null;
/**
 * Air that follows a finger. Call it on every move with how fast it goes, from 0 to 1. It dies down by itself when the
 * calls stop, so there is nothing to end.
 */
export function glide(speed: number, pan = 0) {
  if (!on || !desk?.effects || document.hidden) return;
  const { ctx, fx, effects, shift } = desk;
  if (!air) {
    const [at, length] = sheet.effects.air as [number, number];
    const source = new AudioBufferSourceNode(ctx, { buffer: effects, loop: true, loopStart: at + shift, loopEnd: at + shift + length });
    const tone = new BiquadFilterNode(ctx, { type: "bandpass", frequency: 400, Q: 0.7 });
    const gain = new GainNode(ctx, { gain: 0 });
    const side = new StereoPannerNode(ctx);
    source.connect(tone).connect(gain).connect(side).connect(fx);
    source.start(0, at + shift);
    air = { gain: gain.gain, tone: tone.frequency, pan: side.pan };
  }
  const force = clamp(speed);
  const t = ctx.currentTime;
  air.gain.cancelScheduledValues(t);
  air.gain.setTargetAtTime(0.9 * force ** 1.4, t, 0.035);
  air.gain.setTargetAtTime(0, t + 0.09, 0.09);
  air.tone.setTargetAtTime(320 * 5 ** force, t, 0.05);
  air.pan.setTargetAtTime(clamp(pan, -1, 1), t, 0.05);
}

/** First and last step of the low, middle and high band, and how much each is lifted so all three move about as much. */
const BANDS = [[1, 4, 0.85], [4, 11, 1], [11, 36, 1.7]] as const;
/** How loud it is right now, from 0 to 1: everything, or only the low (0), middle (1) or high (2) band. Read it once a frame. */
export function meter(band?: 0 | 1 | 2): number {
  if (!on || !desk) return 0;
  const { ear, bins } = desk;
  ear.getByteFrequencyData(bins);
  if (band === undefined) return (meter(0) + meter(1) + meter(2)) / 3;
  const [from, to, lift] = BANDS[band];
  let sum = 0;
  for (let i = from; i < to; i++) sum += bins[i]!;
  return clamp((sum / (to - from) / 255) * lift);
}

// ---- links and buttons ----

/** One set of listeners gives everything that can be pressed the same feel. */
function feel() {
  const find = (e: Event) => {
    const it = (e.target as Element | null)?.closest?.<HTMLElement>("a, button, summary, [data-sound]");
    return it && it.dataset.sound !== "none" ? it : null;
  };
  const named = (it: HTMLElement) => (it.dataset.sound && it.dataset.sound in sheet.effects.names ? (it.dataset.sound as SoundName) : null);
  const pan = (e: MouseEvent) => (e.clientX / window.innerWidth - 0.5) * 0.7;
  const off = (it: HTMLElement) => it.getAttribute("aria-disabled") === "true";
  const mouse = { x: -1, y: -1 };
  let touched = 0;
  let held: { it: HTMLElement; x: number; y: number; wait: number; press: () => void } | null = null;
  const drop = () => {
    window.clearTimeout(held?.wait);
    held = null;
  };
  const listen = <K extends "pointerover" | "pointerdown" | "pointermove" | "pointerup" | "pointercancel" | "click">(type: K, does: (e: WindowEventMap[K]) => void) =>
    window.addEventListener(type, does, { capture: true, passive: true });

  listen("pointerover", (e) => {
    // A page that scrolls under a mouse that lies still is not someone pointing at things.
    if (e.pointerType !== "mouse" || e.buttons || (e.clientX === mouse.x && e.clientY === mouse.y)) return;
    const it = find(e);
    if (it && !it.contains(e.relatedTarget as Node | null)) play("hover", { pan: pan(e) });
  });
  listen("pointerdown", (e) => {
    const it = find(e);
    drop();
    touched = performance.now();
    if (!it || e.button) return;
    const at = pan(e);
    const press = () => {
      window.clearTimeout(held?.wait);
      if (held) held.wait = 0;
      play(off(it) ? "end" : "press", { pan: at });
    };
    held = { it, x: e.clientX, y: e.clientY, wait: 0, press };
    // A finger that lands on a link may only be about to scroll, so it gets a moment to make up its mind.
    if (e.pointerType === "mouse") press();
    else held.wait = window.setTimeout(press, 80);
  });
  listen("pointermove", (e) => {
    if (e.pointerType === "mouse") [mouse.x, mouse.y] = [e.clientX, e.clientY];
    if (held && Math.hypot(e.clientX - held.x, e.clientY - held.y) > 10) drop();
  });
  listen("pointercancel", drop);
  listen("pointerup", (e) => {
    if (!held) return;
    const { it, wait, press } = held;
    // A quick tap is one click, not two at once.
    if (wait) press();
    else if (!named(it) && !off(it)) play("release", { pan: pan(e) });
    drop();
  });
  listen("click", (e) => {
    const it = find(e);
    if (!it || off(it)) return;
    const name = named(it);
    // Enter or space: nothing went down first.
    const keys = performance.now() - touched > 700;
    if (name) play(name, { pan: keys ? 0 : pan(e) });
    else if (keys && e.isTrusted) play("press");
  });
}

// ---- films ----

let watch = 0;
/** Says whether this film can be heard. */
export function setFilm(film: object, loud: boolean) {
  const before = films.size;
  if (loud) films.add(film);
  else films.delete(film);
  if (films.size === before) return;
  settle();
  window.clearInterval(watch);
  // A film that was taken off the page cannot tell us it stopped.
  if (films.size) watch = window.setInterval(() => films.forEach((f) => f instanceof Element && !f.isConnected && setFilm(f, false)), 500);
}

/** A film can be heard from now on. Call what comes back when it can’t. */
export function filmSound() {
  const film = {};
  setFilm(film, true);
  return () => setFilm(film, false);
}

function hear({ target }: Pick<Event, "target">) {
  if (target instanceof HTMLVideoElement) setFilm(target, !target.paused && !target.muted && target.volume > 0);
}
