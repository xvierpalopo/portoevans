"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";

/** One observer for every [data-reveal] element, so pages can stay server components. */
export function RevealObserver() {
  const pathname = usePathname();

  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          entry.target.setAttribute("data-in", "");
          io.unobserve(entry.target);
        }
      },
      { rootMargin: "0px 0px -8% 0px" },
    );
    for (const el of document.querySelectorAll("[data-reveal]:not([data-in])")) io.observe(el);
    return () => io.disconnect();
  }, [pathname]);

  // iOS only paints :active on plain elements once something listens for touches.
  useEffect(() => {
    const noop = () => {};
    document.addEventListener("touchstart", noop, { passive: true });
    return () => document.removeEventListener("touchstart", noop);
  }, []);

  return null;
}
