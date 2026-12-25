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

/** Where a throw would come to rest if nothing stopped it. The curve iOS uses for its lists, a touch shorter. */
export const project = (speed: number, rate = 0.997) => ((speed / 1000) * rate) / (1 - rate);

/** Past the end a pull counts less and less, and never reaches `size`. */
export const rubber = (over: number, size: number, give = 0.55) => (Math.sign(over) * (1 - 1 / ((Math.abs(over) * give) / size + 1)) * size);

/** `response` is roughly how many seconds it takes to arrive. `damping` 1 stops dead, less than 1 swings past first. */
export type Feel = { response: number; damping: number };

/** A throw that coasts to its place instead of being pulled there: this spring never moves faster than the finger did. */
export const glide = (distance: number, speed: number): Feel => {
  const t = Math.abs(speed) > 250 && Math.sign(distance) === Math.sign(speed) ? distance / speed : 0;
  return t > 0.12 ? { response: Math.min(1.1, Math.max(0.42, Math.PI * t)), damping: 1 } : feels.snap;
};

/** The springs of this site, by what they are for. */
export const feels = {
  /** A finger pushing something down. */
  press: { response: 0.14, damping: 1 },
  /** And letting it go. */
  release: { response: 0.3, damping: 0.62 },
  /** Leaning towards the pointer. */
  tilt: { response: 0.35, damping: 0.85 },
  /** Picked up. */
  lift: { response: 0.25, damping: 0.75 },
  /** Following the pointer from further away: cameras, magnets, light. */
  follow: { response: 0.5, damping: 0.85 },
  /** A strip or a card that comes to rest in its place. */
  snap: { response: 0.42, damping: 0.86 },
  /** Something thrown home. */
  home: { response: 0.55, damping: 0.68 },
  /** Opening something to full size, and closing it. */
  open: { response: 0.46, damping: 0.84 },
  close: { response: 0.34, damping: 0.9 },
  /** Back to where it was, because nothing came of it. */
  cancel: { response: 0.32, damping: 1 },
} satisfies Record<string, Feel>;

/** One number on a spring. Solved exactly, so it behaves the same at 30, 60 and 120 frames a second. */
export class Spring {
  v = 0;
  to: number;
  constructor(
    public x = 0,
    public feel: Feel = feels.snap,
  ) {
    this.to = x;
  }
  set(x: number) {
    this.x = this.to = x;
    this.v = 0;
  }
  step(dt: number) {
    const w = (2 * Math.PI) / this.feel.response;
    const z = this.feel.damping;
    const d = this.x - this.to;
    if (z >= 1) {
      const e = Math.exp(-w * dt);
      const b = this.v + w * d;
      this.x = this.to + (d + b * dt) * e;
      this.v = (this.v - w * b * dt) * e;
    } else {
      const wd = w * Math.sqrt(1 - z * z);
      const e = Math.exp(-z * w * dt);
      const b = (this.v + z * w * d) / wd;
      const c = Math.cos(wd * dt);
      const s = Math.sin(wd * dt);
      this.x = this.to + e * (d * c + b * s);
      this.v = e * ((b * wd - z * w * d) * c - (d * wd + z * w * b) * s);
    }
    return this.x;
  }
  /** Close enough to stop. `size` is the smallest step anyone can see: 1 for a scale or an angle, 200 for pixels. */
  near(size: number) {
    return Math.abs(this.x - this.to) < 0.0025 * size && Math.abs(this.v) < 0.05 * size;
  }
  get resting() {
    return this.near(1);
  }
}

/**
 * Runs a few springs together and draws only while something moves.
 *   const s = springs({ x: 0, tilt: [0, feels.follow] }, ({ x, tilt }) => { el.style.transform = … });
 * Pass 200 as the last argument when the numbers are pixels.
 *   s.to({ x: 120 }); s.to({ x: 0 }, { x: velocity }); s.set({ x: 40 }); s.stop();
 */
export function springs<K extends string>(from: Record<K, number | [number, Feel]>, draw: (now: Record<K, number>, speed: Record<K, number>) => void, size = 1) {
  const names = Object.keys(from) as K[];
  const all = Object.fromEntries(names.map((k) => [k, Array.isArray(from[k]) ? new Spring(...(from[k] as [number, Feel])) : new Spring(from[k] as number)])) as Record<K, Spring>;
  const now = {} as Record<K, number>;
  const speed = {} as Record<K, number>;
  let frame = 0;
  let last = 0;
  const paint = () => {
    for (const k of names) {
      now[k] = all[k].x;
      speed[k] = all[k].v;
    }
    draw(now, speed);
  };
  const run = (ms: number) => {
    const dt = Math.min(last ? (ms - last) / 1000 : 1 / 60, 0.05);
    last = ms;
    let busy = false;
    for (const k of names) {
      all[k].step(dt);
      if (all[k].near(size)) all[k].set(all[k].to);
      else busy = true;
    }
    paint();
    frame = busy ? requestAnimationFrame(run) : 0;
    if (!busy) last = 0;
  };
  const wake = () => void (frame ||= requestAnimationFrame(run));
  return {
    all,
    /** Sends them somewhere, keeping the speed they have, or the speed given here. */
    to(goal: Partial<Record<K, number>>, kick?: Partial<Record<K, number>>) {
      for (const k in goal) all[k as K].to = goal[k as K]!;
      for (const k in kick) all[k as K].v = kick[k as K]!;
      wake();
    },
    /** Puts them there now, for something that is held. */
    set(at: Partial<Record<K, number>>) {
      for (const k in at) all[k as K].set(at[k as K]!);
      if (!frame) paint();
    },
    stop() {
      cancelAnimationFrame(frame);
      frame = 0;
      last = 0;
    },
  };
}

/** Brings a number back to zero, starting at the speed the finger had. Returns a stop. */
export function settle(x: number, v: number, draw: (x: number) => void, feel: Feel = feels.snap) {
  const s = springs({ x: [x, feel] }, (now) => draw(now.x), 200);
  s.to({ x: 0 }, { x: v });
  return s.stop;
}
