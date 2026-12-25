import { play } from "@/lib/sound";
import { Flick, feels, project, rubber, springs, type Feel } from "@/lib/spring";
import { REDUCED } from "@/lib/use-media";

type Host = {
  dialog: HTMLDialogElement;
  count: number;
  /** The photo on the page that number `i` came from, to fly out of and back into. */
  source: (i: number) => HTMLElement | null;
  /** The visitor moved to another photo. */
  turn: (i: number) => void;
  /** It is back in its place. */
  gone: () => void;
};
type Box = { x: number; y: number; w: number; h: number };

const GAP = 28;
const clamp = (v: number, low = 0, high = 1) => Math.min(high, Math.max(low, v));

/** Where the picture itself is, without the paper or the frame around it. */
const picture = (el: HTMLElement) => (el.matches("img") ? el : (el.querySelector("img") ?? el));
/** The middle and size of something, as seen on screen. */
const seen = (el: Element): Box => {
  const b = el.getBoundingClientRect();
  return { x: b.x + b.width / 2, y: b.y + b.height / 2, w: b.width, h: b.height };
};

/**
 * Moves the big photo: out of its place on the page, along with a finger, and back. Nothing here waits for anything
 * to finish. A photo that is still flying can be caught, thrown the other way or closed.
 */
export function fly({ dialog, count, source, turn, gone }: Host, start: number) {
  const still = window.matchMedia(REDUCED).matches;
  const strip = dialog.querySelector<HTMLElement>(".photos-strip")!;
  const slide = (i: number) => strip.querySelector<HTMLElement>(`[data-slide="${i}"]`);
  let at = start;
  /** The one that is in the air. It stays the same one while the visitor pages on. */
  let hero = start;
  let closing = false;
  let done = false;
  let out: HTMLElement | null = null;
  /** The place on the page, as the big photo sees it: how far away, how small, how round, how much paper. */
  let home = { x: 0, y: 0, s: 1, round: 0, paper: 0, color: "transparent" };

  const step = () => dialog.clientWidth + GAP;
  /** The big photo at rest. The stylesheet decides that, and transforms don’t touch it. */
  const rest = (i: number): Box => {
    const el = slide(i)!.firstElementChild as HTMLElement;
    return { x: dialog.clientWidth / 2, y: el.offsetTop + el.offsetHeight / 2, w: el.offsetWidth, h: el.offsetHeight };
  };

  /** Takes the photo off the page while its big version is up here, so there is only ever one. */
  const lift = (i: number | null) => {
    out?.removeAttribute("data-out");
    out = i === null ? null : source(i);
    out?.setAttribute("data-out", "");
  };

  const find = (i: number) => {
    const el = source(i);
    const big = rest(i);
    if (!el) return void (home = { x: 0, y: big.h * 0.1, s: 0.86, round: 6, paper: 0, color: "transparent" });
    let spot = seen(picture(el));
    if (spot.y < 0 || spot.y > window.innerHeight) {
      el.scrollIntoView({ block: "center", behavior: "instant" });
      spot = seen(picture(el));
    }
    const s = spot.w / big.w;
    const look = getComputedStyle(el);
    home = {
      x: spot.x - big.x,
      y: spot.y - big.y,
      s,
      round: parseFloat(getComputedStyle(picture(el)).borderTopLeftRadius) / s || 0,
      paper: Math.max(0, (seen(el).w - spot.w) / 2 / s),
      color: look.backgroundColor,
    };
  };

  const s = springs({ x: [0, feels.open], y: [0, feels.open], s: [1, feels.open], pan: [0, feels.snap], dim: [0, feels.open] }, (now, speed) => {
    const wide = step();
    for (const el of strip.children as Iterable<Element>) {
      const i = Number((el as HTMLElement).dataset.slide);
      const card = el.firstElementChild as HTMLElement;
      const along = i * wide - now.pan;
      if (i !== hero) {
        card.style.transform = `translate3d(${along.toFixed(2)}px, 0, 0)`;
        continue;
      }
      card.style.transform = `translate3d(${(along + now.x).toFixed(2)}px, ${now.y.toFixed(2)}px, 0) scale(${now.s.toFixed(5)})`;
      // Near its place it turns back into the print it was: same corners, same paper.
      const near = home.s < 0.98 ? clamp((1 - now.s) / (1 - home.s)) : 0;
      card.style.setProperty("--round", `${(4 + (home.round - 4) * near).toFixed(2)}px`);
      card.style.setProperty("--near", near.toFixed(3));
      card.style.setProperty("--paper", `${home.paper.toFixed(2)}px`);
      card.style.setProperty("--paper-color", home.color);
    }
    dialog.style.setProperty("--dim", clamp(now.dim).toFixed(3));
    if (closing && !held && Math.hypot(now.x - home.x, now.y - home.y) < 0.7 && Math.abs(now.s - home.s) < 0.004 && Math.hypot(speed.x, speed.y) < 40) end();
  });

  const go = (goal: Parameters<typeof s.to>[0], kick?: Parameters<typeof s.to>[1], feel?: Feel) => {
    if (feel) for (const k of ["x", "y", "s", "dim"] as const) s.all[k].feel = feel;
    if (still) s.set(goal);
    else s.to(goal, kick);
  };

  function end() {
    if (done) return;
    done = true;
    s.stop();
    lift(null);
    const el = source(at);
    dialog.close();
    el?.focus({ preventScroll: true });
    gone();
  }

  /** From here on it is about the photo that is showing, not the one that flew in. */
  function settle() {
    if (hero === at) return;
    hero = at;
    s.set({ x: 0, y: 0, s: 1 });
  }

  function open(feel: Feel = feels.open, kick?: { x: number; y: number }) {
    closing = false;
    dialog.removeAttribute("data-closing");
    go({ x: 0, y: 0, s: 1, dim: 1 }, kick, feel);
  }

  function close(kick?: { x: number; y: number }) {
    if (done) return;
    settle();
    lift(at);
    find(at);
    if (!closing) play("close", { speed: 0.6 });
    closing = true;
    dialog.setAttribute("data-closing", "");
    go({ x: home.x, y: home.y, s: home.s, dim: 0, pan: at * step() }, kick, kick ? feels.close : feels.open);
    if (still) end();
  }

  /** To another photo. Past the last one the strip only gives a little. */
  function page(way: number, speed = 0) {
    const next = clamp(at + way, 0, count - 1);
    if (next === at) {
      go({ pan: at * step() }, { pan: speed || way * 900 });
      if (way) play("end", { speed: 0.5 });
      return;
    }
    if (closing) open();
    at = next;
    turn(at);
    lift(at);
    play("swipe", { speed: clamp(0.35 + Math.abs(speed) / 4000), pan: way * 0.4 });
    go({ pan: at * step() }, speed ? { pan: speed } : undefined);
  }

  // ---- the finger ----

  type Hold = { id: number; x: number; y: number; from: { x: number; y: number; s: number; pan: number; dim: number }; grip: { x: number; y: number }; axis: "" | "along" | "off"; flying: boolean; flick: Flick };
  let held: Hold | null = null;
  let moved = false;

  function down(e: PointerEvent) {
    moved = false;
    if (held || done || !e.isPrimary || e.button || (e.target as Element).closest("button") || (window.visualViewport?.scale ?? 1) > 1.02) return;
    settle();
    const now = s.all;
    const middle = rest(hero);
    const flying = Math.abs(now.s.x - 1) > 0.01 || Math.hypot(now.x.x, now.y.x) > 3;
    held = {
      id: e.pointerId,
      x: e.clientX,
      y: e.clientY,
      from: { x: now.x.x, y: now.y.x, s: now.s.x, pan: now.pan.x, dim: now.dim.x },
      grip: { x: e.clientX - middle.x - now.x.x, y: e.clientY - middle.y - now.y.x },
      axis: flying ? "off" : "",
      flying,
      flick: new Flick(),
    };
    held.flick.add(e);
    // Caught in the air: it stops where it is.
    if (held.axis) s.set({ x: now.x.x, y: now.y.x, s: now.s.x, dim: now.dim.x });
    if (Math.abs(now.pan.x - at * step()) > 3) {
      held.axis = "along";
      s.set({ pan: now.pan.x });
    }
    if (!held.axis) return;
    // Catching it is not a click.
    moved = true;
    strip.setPointerCapture(e.pointerId);
  }

  function move(e: PointerEvent) {
    if (!held || e.pointerId !== held.id) return;
    held.flick.add(e);
    const dx = e.clientX - held.x;
    const dy = e.clientY - held.y;
    if (Math.hypot(dx, dy) > 6) moved = true;
    if (!held.axis) {
      if (!moved) return;
      held.axis = Math.abs(dx) > Math.abs(dy) ? "along" : "off";
      strip.setPointerCapture(e.pointerId);
      // From here, or the photo would jump by the few pixels it took to decide.
      held.x = e.clientX;
      held.y = e.clientY;
      if (held.axis === "off") {
        lift(at);
        find(at);
      }
      return;
    }
    if (held.axis === "along") {
      const last = (count - 1) * step();
      const to = held.from.pan - dx;
      return s.set({ pan: to < 0 ? rubber(to, dialog.clientWidth) : to > last ? last + rubber(to - last, dialog.clientWidth) : to });
    }
    // Pulled off: it shrinks under the finger, and the point that was grabbed stays under it.
    const tall = dialog.clientHeight;
    const fall = held.flying ? dy : dy < 0 ? rubber(dy, tall * 0.4) : dy;
    const pull = clamp(dy / (tall / 2));
    const size = held.from.s * (1 - 0.35 * pull);
    const k = size / held.from.s;
    s.set({
      s: size,
      x: held.from.x + dx + held.grip.x * (1 - k),
      y: held.from.y + fall + held.grip.y * (1 - k),
      dim: held.from.dim * (1 - pull),
    });
  }

  function up(e: PointerEvent) {
    if (!held || e.pointerId !== held.id) return;
    const { axis, flick, y, flying } = held;
    const v = flick.speed(e.timeStamp);
    held = null;
    if (e.type === "pointercancel") return axis === "along" ? page(0) : axis ? open(feels.cancel) : undefined;
    if (axis === "along") {
      const off = s.all.pan.x - at * step() + project(-v.x);
      const way = Math.abs(off) > step() / 2 ? Math.sign(off) : 0;
      return page(way, -v.x);
    }
    if (axis === "off") {
      if ((e.clientY - y > dialog.clientHeight / 6 && v.y > -200) || v.y > 1200) return close(v);
      // Caught on its way home and let go again: it was wanted after all.
      return open(flying ? feels.open : feels.cancel, v);
    }
  }

  function click(e: MouseEvent) {
    if (moved) return;
    const el = e.target as Element;
    if (!el.closest("button, .photos-photo")) close();
  }

  function key(e: KeyboardEvent) {
    const way = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
    if (way) page(way);
    else if (e.key === "Home") page(-at);
    else if (e.key === "End") page(count - 1 - at);
    else return;
    e.preventDefault();
  }

  // Two fingers on a trackpad: one photo per push, however long the push rolls on.
  let pushed = 0;
  let calm = 0;
  let sum = 0;
  function wheel(e: WheelEvent) {
    e.preventDefault();
    if (e.ctrlKey) return;
    clearTimeout(calm);
    calm = window.setTimeout(() => (sum = pushed = 0), 120);
    if (pushed) return;
    sum += e.deltaX;
    if (Math.abs(sum) < 40) return;
    pushed = 1;
    page(Math.sign(sum));
  }

  function cancel(e: Event) {
    e.preventDefault();
    close();
  }
  /** The browser may close it without asking. The event comes late, so it may also belong to an earlier time. */
  const shut = () => dialog.open || end();
  /** Safari only leaves the page alone when the touch itself is refused. */
  const refuse = (e: TouchEvent) => held?.axis && e.cancelable && e.preventDefault();
  const resize = () => s.set({ pan: at * step(), ...(closing ? null : { x: 0, y: 0, s: 1 }) });

  strip.addEventListener("pointerdown", down);
  strip.addEventListener("pointermove", move);
  strip.addEventListener("pointerup", up);
  strip.addEventListener("pointercancel", up);
  strip.addEventListener("touchmove", refuse, { passive: false });
  dialog.addEventListener("click", click);
  dialog.addEventListener("keydown", key);
  dialog.addEventListener("wheel", wheel, { passive: false });
  dialog.addEventListener("cancel", cancel);
  dialog.addEventListener("close", shut);
  window.addEventListener("resize", resize);

  dialog.showModal();
  play("open", { speed: 0.6 });
  find(start);
  lift(start);
  s.set({ x: home.x, y: home.y, s: home.s, pan: start * step(), dim: 0 });
  open();

  return {
    page,
    close: () => close(),
    /** The slides around the photo changed, so they need their places. */
    place: () => s.set({}),
    destroy() {
      s.stop();
      clearTimeout(calm);
      lift(null);
      dialog.removeEventListener("click", click);
      dialog.removeEventListener("keydown", key);
      dialog.removeEventListener("wheel", wheel);
      dialog.removeEventListener("cancel", cancel);
      dialog.removeEventListener("close", shut);
      window.removeEventListener("resize", resize);
      strip.removeEventListener("pointerdown", down);
      strip.removeEventListener("pointermove", move);
      strip.removeEventListener("pointerup", up);
      strip.removeEventListener("pointercancel", up);
      strip.removeEventListener("touchmove", refuse);
      if (dialog.open) dialog.close();
    },
  };
}
