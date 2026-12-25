/**
 * What the loading screen waits for. Anything that has to be there before a visitor walks in is passed through
 * `hold`, and comes back unchanged. After the first load nobody is listening, so holding costs nothing.
 * `within` is for things below the first screen: after that many milliseconds they no longer keep the door shut.
 */
const waiting = new Set<Promise<unknown>>();
let all = 0;
let onMove: (() => void) | undefined;
let next: (() => void) | undefined;
/** What sits under the first screen gets this long. */
export const BELOW = 6_000;

export function hold<P extends Promise<unknown>>(promise: P, within?: number): P {
  all++;
  waiting.add(promise);
  const end = () => {
    waiting.delete(promise);
    onMove?.();
    next?.();
  };
  promise.then(end, end);
  if (within) setTimeout(end, Math.max(0, within - performance.now()));
  return promise;
}

let here: () => void;
/** The page itself. React can wake it up later than the frame around it, so the loading screen waits for this first. */
const page = hold(new Promise<void>((done) => (here = done)));
export const arrived = () => here();

const frame = () => new Promise((done) => requestAnimationFrame(() => setTimeout(done)));

/** Resolves once nothing is left to wait for. `move` hears how far along it is, from 0 to 1. */
export async function everything(move: (part: number) => void) {
  onMove = () => move((all - waiting.size) / all);
  await page;
  // What has just been put on the page still gets a moment to ask for more.
  for (let quiet = 0; quiet < 2; quiet++) {
    await frame();
    if (!waiting.size) continue;
    quiet = -1;
    // One at a time, because some of them may stop counting before they are done.
    await new Promise<void>((done) => (next = done));
  }
  onMove = undefined;
}
