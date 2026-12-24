import { useMemo, useRef, type MouseEvent, type PointerEvent } from "react";
import { Flick, settle } from "@/lib/spring";
import { REDUCED } from "@/lib/use-media";

/** A pull that would coast this far across the panel turns the page. */
const TURN = 0.24;

/**
 * Swiping between the open objects. The words follow the finger one to one, `onSlide` moves the object with them, and
 * a spring takes over at the speed the finger had. The arrows use the same spring.
 */
export function usePager(step: (by: number) => void, onSlide: (x: number, width: number) => void) {
  const words = useRef<HTMLDivElement>(null);
  const slide = useRef(onSlide);
  slide.current = onSlide;

  return useMemo(() => {
    let x = 0;
    let way = 1;
    /** Where the next words come from, and how fast. */
    let entry = { from: 0, speed: 0 };
    let stop = () => {};
    let base: number | null = null;
    let finger: { id: number; x: number; y: number; flick: Flick; locked: boolean } | null = null;
    let swiped = -Infinity;

    const width = () => words.current?.parentElement?.clientWidth || 1;
    const calm = () => window.matchMedia(REDUCED).matches;

    function draw(to: number) {
      x = to;
      const el = words.current;
      if (el) {
        el.style.transform = to ? `translate3d(${to.toFixed(2)}px, 0, 0)` : "";
        el.style.opacity = to ? Math.max(0, 1 - Math.abs(to) / (width() * 0.55)).toFixed(3) : "";
      }
      slide.current(to, width());
    }

    /** The old words leave together with the old object, in the same 0.14 seconds. */
    function wave() {
      const el = words.current;
      if (!el || calm()) return;
      const old = el.cloneNode(true) as HTMLElement;
      const panel = el.parentElement!;
      old.inert = true;
      old.setAttribute("aria-hidden", "true");
      old.querySelector("#thing")?.removeAttribute("id");
      Object.assign(old.style, { position: "absolute", left: `${el.offsetLeft}px`, width: `${el.offsetWidth}px`, bottom: `${panel.clientHeight - el.offsetTop - el.offsetHeight}px` });
      panel.append(old);
      const gone = old.animate([{ transform: `translate3d(${x}px, 0, 0)` }, { transform: `translate3d(${x - way * width() * 0.3}px, 0, 0)`, opacity: 0 }], { duration: 140, fill: "forwards" });
      gone.onfinish = () => old.remove();
    }

    function turn(by: number, from: number, speed: number) {
      stop();
      way = by;
      wave();
      entry = { from, speed };
      step(by);
    }

    const pull = (dx: number) => {
      if (base === null) {
        stop();
        // Picks the words up where they are, even in the middle of a spring.
        base = x - dx;
      }
      const w = width();
      draw(Math.max(-w, Math.min(w, base + dx)));
    };
    const release = (speed: number) => {
      if (base === null) return;
      base = null;
      const w = width();
      const coast = x + speed * 0.16;
      if (Math.abs(coast) > w * TURN && Math.sign(coast) === Math.sign(x)) {
        const by = x < 0 ? 1 : -1;
        turn(by, x + by * w, speed);
      } else if (calm()) draw(0);
      else stop = settle(x, speed, draw);
    };

    return {
      words,
      pull,
      release,
      way: () => way,
      go: (by: number) => turn(by, by * Math.min(width() * 0.42, 190), 0),
      /** Called when the panel closes. */
      rest() {
        stop();
        x = 0;
        base = finger = null;
      },
      /** Called in the same frame as the new object and its words. */
      arrive() {
        if (calm()) return draw(0);
        draw(entry.from);
        stop = settle(entry.from, entry.speed, draw);
      },
      touch: {
        onPointerDown(e: PointerEvent) {
          if (!e.isPrimary || e.button !== 0) return;
          finger = { id: e.pointerId, x: e.clientX, y: e.clientY, flick: new Flick(), locked: false };
          finger.flick.add(e);
        },
        onPointerMove(e: PointerEvent) {
          if (finger?.id !== e.pointerId) return;
          finger.flick.add(e);
          const dx = e.clientX - finger.x;
          if (!finger.locked) {
            const dy = Math.abs(e.clientY - finger.y);
            if (Math.max(Math.abs(dx), dy) < 8) return;
            if (dy > Math.abs(dx)) return void (finger = null);
            finger.locked = true;
            e.currentTarget.setPointerCapture(e.pointerId);
          }
          pull(dx);
        },
        onPointerUp(e: PointerEvent) {
          if (finger?.id !== e.pointerId) return;
          if (finger.locked) {
            swiped = e.timeStamp;
            release(finger.flick.speed(e.timeStamp).x);
          }
          finger = null;
        },
        onPointerCancel() {
          if (finger?.locked) release(0);
          finger = null;
        },
        /** A swipe that started on a button is not a click on it. */
        onClickCapture(e: MouseEvent) {
          if (e.timeStamp - swiped > 80) return;
          e.preventDefault();
          e.stopPropagation();
        },
        onDragStart: (e: { preventDefault: () => void }) => e.preventDefault(),
      },
    };
  }, [step]);
}
