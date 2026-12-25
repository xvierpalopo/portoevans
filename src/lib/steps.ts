import { REDUCED } from "@/lib/use-media";

type Options = {
  /** The tall box that is scrolled through, and the one inside it that stays pinned. */
  track: HTMLElement;
  pin: HTMLElement;
  count: number;
  /** Walks to one of them and puts the page at its stop. `speed` is in steps per second. */
  go: (index: number, speed: number) => void;
};

/** After this long without a wheel event a swipe is over, its momentum included. */
const QUIET = 130;
const mean = (list: number[]) => list.reduce((sum, v) => sum + v, 0) / Math.max(1, list.length);

/**
 * One swipe on a touchpad, one project. However hard the swipe, it stops at the next one, right in the middle, and the
 * momentum that is left goes nowhere. The next swipe goes on. Past the first and the last one the page scrolls as ever.
 * Fingers on a screen don’t send these events, so phones are not touched by this.
 */
export function wheelSteps({ track, pin, count, go }: Options) {
  if (window.matchMedia(REDUCED).matches) return () => {};
  const html = document.documentElement;
  /** Still inside the swipe that made the last step. */
  let spent = false;
  /** This swipe is on its way out of the section. */
  let free = false;
  let stepped = 0;
  let last = 0;
  let sum = 0;
  let recent: number[] = [];
  /** Where the page was before: above, inside or below. */
  let side = 0;
  let braked = false;
  let timer = 0;
  /** The stop this swipe belongs to, and which way it went. */
  let goal = -1;
  let headed = 0;

  const read = () => {
    const box = track.getBoundingClientRect();
    return { y: -box.top, span: Math.max(1, box.height - pin.offsetHeight) };
  };
  const stop = (index: number, span: number) => (span * index) / (count - 1);
  const put = (index: number, { y, span }: { y: number; span: number }, behavior: ScrollBehavior) => window.scrollTo({ top: window.scrollY - y + stop(index, span), behavior });
  const where = ({ y, span }: { y: number; span: number }) => (y < -1 ? -1 : y > span + 1 ? 1 : 0);

  /** Browsers no longer let a page refuse a swipe that began outside. Then the page can’t be scrolled until it is over. */
  function brake() {
    if (braked) return;
    braked = true;
    if (window.innerWidth > html.clientWidth) html.style.scrollbarGutter = "stable";
    html.style.overflow = "hidden";
  }
  function loosen() {
    if (!braked) return;
    braked = false;
    html.style.overflow = html.style.scrollbarGutter = "";
  }
  /**
   * The hand has left. Whatever is on the screen now stands exactly in the middle: a swipe that ran out just before
   * the section is brought in, one that barely left it is taken back, and in between there is no resting place.
   */
  function settle() {
    loosen();
    const at = read();
    const H = window.innerHeight;
    side = where(at);
    if (side === 0) {
      const f = (at.y / at.span) * (count - 1);
      const index = goal >= 0 && Math.abs(goal - f) < 0.6 ? goal : Math.round(f);
      if (Math.abs(stop(index, at.span) - at.y) > 1) go(index, 0);
      return;
    }
    const gap = side < 0 ? -at.y : at.y - at.span;
    const reach = headed === -side ? 0.55 : 0.12;
    if (gap < H * reach) put(side < 0 ? 0 : count - 1, at, "smooth");
  }
  function over() {
    loosen();
    spent = free = false;
    goal = -1;
    sum = 0;
    recent = [];
  }

  /** A new push while the old momentum is still running out, or a hand that simply keeps going. */
  function again(size: number, now: number) {
    const since = now - stepped;
    const [older, newer] = [recent.slice(-10, -5), recent.slice(-5)];
    if (since > 320 && older.length > 2 && size > mean(newer) * 1.7 + 6) return true;
    return since > 700 && older.length === 5 && mean(newer) > 4 && mean(newer) >= mean(older) * 0.96;
  }

  function wheel(e: WheelEvent) {
    if (e.ctrlKey || e.defaultPrevented || document.querySelector("dialog[open]")) return;
    const unit = e.deltaMode === 1 ? 18 : e.deltaMode === 2 ? window.innerHeight : 1;
    const across = Math.abs(e.deltaX) > Math.abs(e.deltaY);
    const delta = (across ? e.deltaX : e.deltaY) * unit;
    if (!delta) return;
    // The touchpad’s own clock. A page that stutters for a moment has not been swiped twice.
    const now = e.timeStamp;
    const fresh = now - last > QUIET;
    if (fresh) over();
    last = now;
    clearTimeout(timer);
    timer = window.setTimeout(settle, QUIET + 40);

    const at = read();
    // Only within one swipe does it mean anything where the page was: the keyboard moves it too.
    const before = fresh ? where(at) : side;
    side = where(at);
    const way = Math.sign(delta);
    if (!across) headed = way;
    const size = Math.abs(delta);
    const held = spent && !again(size, now);
    recent.push(size);
    if (recent.length > 12) recent.shift();

    // Coming in, from above or below: the first project it meets is where this swipe ends.
    const next = across ? at.y : at.y + (e.cancelable ? delta : 0);
    const enters = !across && !free && (side !== 0 ? (side < 0 && way > 0 && next >= 0) || (side > 0 && way < 0 && next <= at.span) : before !== 0 && before === -way);
    if (enters) {
      if (e.cancelable) e.preventDefault();
      else brake();
      const index = way > 0 ? 0 : count - 1;
      put(index, at, "instant");
      goal = index;
      side = 0;
      spent = true;
      stepped = now;
      sum = 0;
      return;
    }
    if (side !== 0 || free) return;

    const f = (at.y / at.span) * (count - 1);
    const index = way > 0 ? Math.floor(f + 0.02) + 1 : Math.ceil(f - 0.02) - 1;
    const out = index < 0 || index > count - 1;
    if (out && !held && !across) {
      free = true;
      loosen();
      return;
    }
    if (e.cancelable) e.preventDefault();
    else brake();
    if (held || out) {
      // Momentum that slipped through may have moved the page a little.
      if (goal >= 0 && Math.abs(stop(goal, at.span) - at.y) > 1) put(goal, at, "instant");
      return;
    }
    spent = false;
    sum = Math.sign(sum) === way ? sum + delta : delta;
    if (Math.abs(sum) < 12) return;
    spent = true;
    stepped = now;
    sum = 0;
    goal = index;
    go(index, way * Math.min(3, size / 40));
  }

  // Only while the section is near, because a listener that may refuse to scroll has to be asked every time.
  const near = new IntersectionObserver(
    ([entry]) => {
      window.removeEventListener("wheel", wheel);
      over();
      side = where(read());
      if (entry!.isIntersecting) window.addEventListener("wheel", wheel, { passive: false });
    },
    { rootMargin: "60% 0px" },
  );
  near.observe(track);
  return () => {
    near.disconnect();
    clearTimeout(timer);
    loosen();
    window.removeEventListener("wheel", wheel);
  };
}
