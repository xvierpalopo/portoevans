import { play } from "@/lib/sound";

/** Steps of the scale the music is in, so a run of ticks climbs in tune with it. */
const LADDER = [-7, -5, -3, 0, 2, 5, 7, 9, 12];
let rung = -1;

/**
 * What the scene and the pages call their sounds. Each one is a `play` from the sound desk, which does nothing until
 * the visitor turns sound on.
 */
export const sfx = {
  /** The sound button makes its own sound now. */
  hello() {},
  grab: () => play("pickup"),
  drop: () => play("drop", { speed: 0.3 }),
  throw: (speed = 0.8) => play("swipe", { speed }),
  bonk: (power: number) => play("drop", { speed: 0.35 + 0.65 * power }),
  open: () => play("open", { speed: 0.6 }),
  close: () => play("close", { speed: 0.6 }),
  /** Paging to a neighbour: 1 for next, -1 for previous. */
  page: (way: number) => play("swipe", { speed: 0.6, pan: Math.sign(way) * 0.4, pitch: Math.sign(way) }),
  /** Into a project, and back out. */
  enter: () => play("open"),
  leave: () => play("close"),
  /** Sideways to another page: 1 to the right, -1 to the left. */
  slide: (way = 1) => play(way < 0 ? "left" : "right"),
  /** A detent while something is dragged or scrolled along. Pass how far along it is, from 0 to 1. */
  tick(at = 0.5) {
    const next = Math.round(Math.min(1, Math.max(0, at)) * (LADDER.length - 1));
    if (next === rung) return;
    rung = next;
    play("tick", { pitch: LADDER[next] });
  },
};
export type Sfx = typeof sfx;
