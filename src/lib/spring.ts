type Point = { t: number; x: number; y: number };

/** How fast a finger was going when it let go, measured over its last tenth of a second. */
export class Flick {
  private trail: Point[] = [];
  add(e: { clientX: number; clientY: number; timeStamp: number }) {
    this.trail.push({ t: e.timeStamp, x: e.clientX, y: e.clientY });
    while (this.trail.length > 2 && e.timeStamp - this.trail[0]!.t > 100) this.trail.shift();
  }
  /** In px per second. A finger that stopped before letting go threw nothing. */
  speed(now: number) {
    const a = this.trail[0];
    const b = this.trail.at(-1);
    if (!a || !b || b.t - a.t < 6 || now - b.t > 80) return { x: 0, y: 0 };
    const s = (b.t - a.t) / 1000;
    return { x: (b.x - a.x) / s, y: (b.y - a.y) / s };
  }
}

const STEP = 1 / 240;

/** Brings a number back to zero like the objects in the scene do, starting at the speed the finger had. Returns a stop. */
export function settle(x: number, v: number, draw: (x: number) => void, k = 190, c = 25) {
  let last = 0;
  let left = 0;
  let frame = requestAnimationFrame(function run(ms) {
    left = Math.min(left + (last ? (ms - last) / 1000 : 1 / 60), 0.05);
    last = ms;
    for (; left >= STEP; left -= STEP) {
      v += (-x * k - v * c) * STEP;
      x += v * STEP;
    }
    if (Math.abs(x) < 0.3 && Math.abs(v) < 8) return draw(0);
    draw(x);
    frame = requestAnimationFrame(run);
  });
  return () => cancelAnimationFrame(frame);
}
