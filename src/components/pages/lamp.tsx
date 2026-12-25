"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { springs } from "@/lib/spring";
import { REDUCED } from "@/lib/use-media";

/** Where the lamp hangs when nobody holds it, as a share of the screen. */
const HOME = { wide: [0.62, 0.36], phone: [0.68, 0.3] } as const;

/**
 * The night of the exam year: one lamp, and everything on the wall throws its shadow away from it. The lamp follows the
 * mouse, or goes where a finger touches. Scrolling moves the wall past the lamp, so the shadows turn by themselves too.
 */
export function Lamp({ children }: { children: ReactNode }) {
  const box = useRef<HTMLElement>(null);
  const pool = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = box.current!;
    const casts = [...el.querySelectorAll<HTMLElement>("[data-lamp]")];
    if (window.matchMedia(REDUCED).matches) return;
    const home = () => {
      const [x, y] = window.innerWidth > 760 ? HOME.wide : HOME.phone;
      return { x: x * window.innerWidth, y: y * window.innerHeight };
    };
    const at = home();
    const draw = ({ x, y }: { x: number; y: number }) => {
      pool.current!.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`;
      const reach = Math.max(420, window.innerWidth * 0.5);
      for (const cast of casts) {
        const r = cast.parentElement!.getBoundingClientRect();
        if (r.bottom < -200 || r.top > window.innerHeight + 200) continue;
        const dx = (r.left + r.width / 2 - x) / reach;
        const dy = (r.top + r.height / 2 - y) / reach;
        const far = Math.hypot(dx, dy);
        const k = (r.width * 0.34) / Math.max(0.35, far + 0.25);
        // Closest to the lamp the shadow is short and sharp, further away long and faint.
        cast.style.transform = `translate3d(${(dx * k).toFixed(1)}px, ${(dy * k + 6).toFixed(1)}px, 0) scale(${(1 + Math.min(far, 1.4) * 0.05).toFixed(3)})`;
        cast.style.opacity = Math.max(0.35, 0.92 - far * 0.4).toFixed(3);
      }
    };
    const s = springs({ x: [at.x, { response: 0.7, damping: 0.8 }], y: [at.y, { response: 0.7, damping: 0.8 }] }, draw);
    draw(at);
    let frame = 0;
    const scroll = () => void (frame ||= requestAnimationFrame(() => ((frame = 0), draw({ x: s.all.x.x, y: s.all.y.x }))));
    const follow = (e: PointerEvent) => s.to({ x: e.clientX, y: e.clientY });
    const leave = (e: PointerEvent) => e.pointerType === "mouse" && s.to(home());
    const io = new IntersectionObserver(([entry]) => {
      window.removeEventListener("scroll", scroll);
      if (entry!.isIntersecting) window.addEventListener("scroll", scroll, { passive: true });
      scroll();
    });
    io.observe(el);
    el.addEventListener("pointermove", follow, { passive: true });
    el.addEventListener("pointerdown", follow, { passive: true });
    el.addEventListener("pointerleave", leave);
    return () => {
      s.stop();
      io.disconnect();
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", scroll);
      el.removeEventListener("pointermove", follow);
      el.removeEventListener("pointerdown", follow);
      el.removeEventListener("pointerleave", leave);
    };
  }, []);
  return (
    <section ref={box} className="chapter night">
      <div className="hour" aria-hidden="true">
        <div className="hour-view">
          <div ref={pool} className="pool" />
        </div>
      </div>
      {children}
    </section>
  );
}
