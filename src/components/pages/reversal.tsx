import type { CSSProperties } from "react";

/** Advance widths in em, Inter Tight at weight 500. They place every letter before any script runs. */
const WIDE: Record<string, number> = { S: 0.601, p: 0.574, a: 0.529, r: 0.342, t: 0.329, n: 0.556, N: 0.705, s: 0.493 };
const TRACK = -0.045;
const FROM = "Spartan";
const TO = "Natraps";

const places = (word: string) => {
  let x = 0;
  return [...word].map((letter) => {
    const at = x;
    x += WIDE[letter]! + TRACK;
    return { letter, at };
  });
};
const start = places(FROM);
const end = places(TO);
const HALF = (FROM.length - 1) / 2;

/**
 * Spartan and Natraps are the same seven letters. The word is reversed the way a program reverses a list: the two
 * ends change places, then the next two in, and the middle one stays. The left one goes over, the right one under.
 * The stylesheet decides what drives it: the page scrolling past, or a finger on the match (--t).
 */
export const Reversal = ({ scrub }: { scrub?: boolean }) => (
  <span className="flip" aria-hidden="true">
    {start.map(({ letter, at }, i) => {
      const goal = end[FROM.length - 1 - i]!;
      /** 0 for the outer pair, 3 for the letter in the middle. */
      const pair = Math.min(i, FROM.length - 1 - i);
      const style = {
        "--x": at.toFixed(3),
        "--dx": (goal.at - at).toFixed(3),
        "--lift": i === HALF ? 0 : Math.sign(i - HALF) * (1 - pair * 0.12),
        "--small": i === HALF ? 1 : 0.56 + pair * 0.08,
        "--from": Math.min(pair, 2) / 4,
      } as CSSProperties;
      return (
        <span key={i} className={scrub ? "scrub" : undefined} style={style}>
          <span className={scrub ? "scrub" : undefined}>
            {goal.letter === letter ? (
              letter
            ) : (
              <>
                <i className={scrub ? "scrub" : undefined}>{letter}</i>
                <i className={scrub ? "scrub" : undefined}>{goal.letter}</i>
              </>
            )}
          </span>
        </span>
      );
    })}
  </span>
);
