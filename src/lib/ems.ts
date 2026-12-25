import type { CSSProperties } from "react";

/** Advance widths of Inter Tight 500, in thousandths of an em. Measured on this site’s own font file. */
const wide: Record<string, number> = {
  "0": 604, "1": 370, "2": 571, "3": 602, "4": 612, "5": 575, "6": 589, "7": 528, "8": 588, "9": 589, " ": 223,
  a: 529, b: 574, c: 528, d: 574, e: 543, f: 327, g: 575, h: 561, i: 207, j: 207, k: 514, l: 207, m: 843, n: 556, o: 560, p: 574, q: 574, r: 342, s: 493, t: 329, u: 553, v: 524, w: 783, x: 509, y: 524, z: 509,
  A: 657, B: 612, C: 694, D: 679, E: 560, F: 544, G: 707, H: 699, I: 227, J: 509, K: 623, L: 522, M: 859, N: 705, O: 726, P: 597, Q: 727, R: 603, S: 601, T: 608, U: 695, V: 657, W: 941, X: 624, Y: 643, Z: 597,
  ".": 260, ",": 274, "/": 325, "%": 786, "+": 624, "-": 420, "±": 624, "~": 624, "’": 273,
};

/** Tracking of the giant type, the same as in work.css. */
const TRACK = 55;

/** How wide a line of giant type is, in ems, so the stylesheet can make it touch both margins at any size. */
export const ems = (text: string) => Number(([...text].reduce((sum, c) => sum + (wide[c] ?? 600) - TRACK, 0) / 1000).toFixed(3));

/** The hair of space before each letter, measured the same way. Giant type steps back by it, onto the margin. */
const lead: Record<string, number> = { "0": 35, "1": 25, "2": 48, "3": 46, "4": 34, "5": 51, "6": 35, "7": 23, "8": 35, "9": 35, P: 59, B: 59, D: 59, L: 59, T: 23, t: 7, C: 35, S: 30, A: 4, p: 51, a: 24, c: 26, s: 26, "±": 76 };

/** Both numbers for the stylesheet: --ems and --in. */
export const fit = (...texts: string[]) => ({ "--ems": Math.max(...texts.map(ems)), "--in": Math.min(...texts.map((t) => (lead[t[0]!] ?? 40) / 1000)) }) as CSSProperties;
