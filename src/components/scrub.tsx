"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { REDUCED } from "@/lib/use-media";

/**
 * Scroll-linked movement lives in the stylesheet, on `animation-timeline: view()`. Browsers without it get the same
 * keyframes, paused, and this writes how far along each one is into --p. See “scrubbing” in globals.css.
 *
 * data-scrub="cover": from the first pixel at the bottom of the screen to the last one at the top.
 * data-scrub="pin": while a sticky child holds still inside a taller parent.
 * data-scrub="dive": both, from the bottom of the screen until the sticky child lets go.
 */
export function Scrub() {
  const pathname = usePathname();
  useEffect(() => {
    if (CSS.supports("animation-timeline: view()") || window.matchMedia(REDUCED).matches) return;
    const list = [...document.querySelectorAll<HTMLElement>("[data-scrub]")];
    let frame = 0;
    const draw = () => {
      frame = 0;
      const h = window.innerHeight;
      // Everything is measured first and written after, so the browser works out the layout once per frame.
      const put: [HTMLElement, string][] = [];
      for (const el of list) {
        const { top, height } = el.getBoundingClientRect();
        if (top > h * 1.5 || top + height < -h / 2) continue;
        const mode = el.dataset.scrub;
        const hold = mode === "cover" ? 0 : Math.max(1, height - (el.firstElementChild as HTMLElement).offsetHeight);
        const p = mode === "pin" ? -top / hold : mode === "dive" ? (h - top) / (h + hold) : (h - top) / (h + height);
        put.push([el, Math.min(1, Math.max(0, p)).toFixed(4)]);
      }
      for (const [el, p] of put) el.style.setProperty("--p", p);
    };
    const ask = () => void (frame ||= requestAnimationFrame(draw));
    draw();
    window.addEventListener("scroll", ask, { passive: true });
    window.addEventListener("resize", ask);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", ask);
      window.removeEventListener("resize", ask);
    };
  }, [pathname]);
  return null;
}
