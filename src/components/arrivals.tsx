"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { REDUCED } from "@/lib/use-media";

/** Each block that comes in on its own. A list inside a block comes in item by item. */
const BLOCKS = ".white > .wrap > *";
const LISTS = ".intro-row";
/** Pictures and things to play with travel further than words. */
const HEAVY = ".media, .block";

/**
 * Brings every block in once, the first time it is scrolled to. The page is complete without this: a block is only
 * hidden after the script runs, and only when it is still below the screen.
 */
export function Arrivals() {
  const pathname = usePathname();

  useEffect(() => {
    if (window.matchMedia(REDUCED).matches) return;
    let y = window.scrollY;
    let at = performance.now();
    let speed = 0;
    const measure = () => {
      const now = performance.now();
      if (now === at) return;
      speed = Math.abs(window.scrollY - y) / (now - at);
      y = window.scrollY;
      at = now;
    };
    const io = new IntersectionObserver((entries) => {
      let turn = 0;
      // Someone flicking through wants the page to be there already.
      const fast = performance.now() - at < 120 && speed > 1.8;
      for (const { isIntersecting, target, boundingClientRect } of entries) {
        if (!isIntersecting) continue;
        io.unobserve(target);
        // Faster than anyone can read: no fading either, or a quick thumb sees empty bands.
        if (performance.now() - at < 120 && speed > 3.2) {
          target.removeAttribute("data-wait");
          continue;
        }
        const heavy = target.matches(HEAVY) || target.firstElementChild?.matches(HEAVY);
        const way = boundingClientRect.top < 0 ? -1 : 1;
        target.animate([{ opacity: 0, transform: `translate3d(0, ${way * (heavy ? 72 : 34)}px, 0) scale(${heavy ? 0.965 : 1})` }, { opacity: 1, transform: "none" }], {
          duration: (heavy ? 950 : 760) * (fast ? 0.55 : 1),
          delay: fast ? 0 : Math.min(turn++, 4) * 65,
          easing: "cubic-bezier(.22, 1, .36, 1)",
          fill: "backwards",
        });
        target.removeAttribute("data-wait");
        // In a row that swipes sideways, the ones past the edge are simply there when the finger brings them in.
        for (const next of target.parentElement!.querySelectorAll(":scope > [data-wait]"))
          if (next.getBoundingClientRect().left >= window.innerWidth) {
            io.unobserve(next);
            next.removeAttribute("data-wait");
          }
      }
    });

    const blocks = [...document.querySelectorAll(BLOCKS)].flatMap((el) => (el.matches(LISTS) ? [...el.children] : [el]));
    const below = blocks.filter((el) => el.hasAttribute("data-wait") || el.getBoundingClientRect().top > window.innerHeight);
    for (const el of below) {
      el.setAttribute("data-wait", "");
      io.observe(el);
    }
    window.addEventListener("scroll", measure, { passive: true });
    return () => {
      window.removeEventListener("scroll", measure);
      io.disconnect();
    };
  }, [pathname]);

  return null;
}
