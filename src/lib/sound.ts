"use client";

import { useSyncExternalStore } from "react";

/**
 * One sound desk for the whole site: music and small effects behind a single button. It lives outside React, so it
 * keeps playing from page to page. Nothing is created until the visitor turns sound on.
 */
type Desk = { ctx: AudioContext; out: GainNode; fx: AudioNode; music: GainNode; dip: GainNode };
let desk: Desk | null = null;
let on = false;
let loaded = false;
let sleep = 0;
const listeners = new Set<() => void>();
/** Films that can be heard right now. The music waits for them. */
const films = new Set<Element>();
const KEEP = "sound";
/**
 * Written by tools/bed/build.mjs. The file holds a bit more than one round of chords, so the loop never lands on its
 * edges, then two mallet notes with their room.
 */
const BED = { src: "/assets/audio/bed.m4a", from: 0.15, length: 57.6, notes: [{ at: 58.2, step: 14 }, { at: 61.9, step: 23 }], ring: 3.55 };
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
  // Effects go through a soft top end and a small room, so nothing sounds glued to the speaker.
  const fx = new BiquadFilterNode(ctx, { type: "lowpass", frequency: 3600, Q: 0.4 });
  fx.connect(out);
  fx.connect(new ConvolverNode(ctx, { buffer: room(ctx) }))
    .connect(new GainNode(ctx, { gain: 0.32 }))
    .connect(out);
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
      const began = ctx.currentTime + 0.05;
      bed.start(began, BED.from);
      player = improviser(ctx, buffer, music, began);
      loaded = true;
      level();
    })
    // Without the music the effects still work.
    .catch((error: unknown) => console.warn("The music could not start.", error));
  return { ctx, out, fx, music, dip };
}

/** A small, dark room: noise that dies away in under a second and loses its top first. */
function room(ctx: AudioContext) {
  const n = Math.round(ctx.sampleRate * 0.9);
  const buffer = ctx.createBuffer(2, n, ctx.sampleRate);
  for (const side of [0, 1]) {
    const data = buffer.getChannelData(side);
    let low = 0;
    for (let i = 0; i < n; i++) {
      const t = i / n;
      low += (Math.random() * 2 - 1 - low) * (0.42 - 0.36 * t);
      data[i] = low * Math.min(1, i / (ctx.sampleRate * 0.012)) * (1 - t) ** 3.2;
    }
  }
  return buffer;
}

/** D major without the two notes that can rub, in steps from D3. Everything that plays a note picks from here. */
export const LADDER = [12, 14, 16, 19, 21, 24, 26, 28, 31];
export const hertz = (step: number) => 146.832 * 2 ** (step / 12);
const BAR = 7.2;
type Note = { at: number; rung: number; loud: number };

/** One bar of melody: often nothing, else a few steps along the scale. Now and then the last idea comes back, moved. */
export function phrase(last: Note[], random = Math.random): Note[] {
  if (random() < 0.27) return [];
  const top = LADDER.length - 1;
  if (last.length > 1 && last[0]!.loud > 0.5 && random() < 0.42) {
    const move = random() < 0.5 ? -1 : 1;
    if (last.every((n) => n.rung + move >= 0 && n.rung + move <= top)) return last.map((n) => ({ ...n, rung: n.rung + move, loud: n.loud * 0.78 }));
  }
  const notes: Note[] = [];
  const count = 1 + Math.floor(random() * random() * 4.6);
  let at = random() * 1.8;
  let rung = 2 + Math.floor(random() * 5);
  for (let i = 0; i < count && at < 6.4; i++) {
    notes.push({ at: at + random() * 0.03, rung, loud: 0.6 + random() * 0.4 });
    at += 0.9 * (1 + Math.floor(random() * 3) / 2);
    const step = [-2, -1, -1, 1, 1, 2][Math.floor(random() * 6)]!;
    rung += rung + step < 0 || rung + step > top ? -step : step;
  }
  return notes;
}

let player: ((play: boolean) => void) | null = null;
/** Plays the mallet over the chords, a bar at a time and always a little ahead, so a busy page cannot make it late. */
function improviser(ctx: AudioContext, buffer: AudioBuffer, music: GainNode, began: number) {
  let timer = 0;
  let bar = 0;
  let last: Note[] = [];
  const write = () => {
    for (; bar * BAR < ctx.currentTime - began + 1.6; bar++) {
      const notes = phrase(last);
      if (notes.length) last = notes;
      for (const { at, rung, loud } of notes) {
        const step = LADDER[rung]!;
        const { at: from, step: base } = BED.notes[step > 18 ? 1 : 0]!;
        const source = new AudioBufferSourceNode(ctx, { buffer, playbackRate: 2 ** ((step - base) / 12) });
        // The higher ones a touch softer: a phone makes them louder by itself.
        source.connect(new GainNode(ctx, { gain: loud * (0.62 - rung * 0.028) })).connect(music);
        source.start(began + bar * BAR + at, from, BED.ring);
      }
    }
  };
  return (play: boolean) => {
    window.clearInterval(timer);
    if (!play) return;
    // Whatever went by in silence stays unplayed.
    bar = Math.max(bar, Math.ceil((ctx.currentTime - began) / BAR));
    write();
    timer = window.setInterval(write, 500);
  };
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
  player?.(play);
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

/** Where effects are played, or nothing while sound is off. The music steps back for as long as the effect lasts. */
export function mixer(hold = 0.28) {
  if (!on || !desk || document.hidden) return null;
  const { ctx, fx, dip } = desk;
  if (hold) {
    const t = ctx.currentTime;
    dip.gain.cancelScheduledValues(t);
    dip.gain.setTargetAtTime(0.5, t, 0.03);
    dip.gain.setTargetAtTime(1, t + hold, 0.45);
  }
  return { ctx, out: fx };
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
