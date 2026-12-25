"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { useSay } from "@/components/site";
import type { Both } from "@/content/both";
import { toneStyle } from "@/lib/tones";
import { BELOW, hold } from "@/lib/ready";
import { REDUCED } from "@/lib/use-media";
import type { StandName } from "./stand-engine";

/** One object under the project’s own lamp, with words beside it. The words are complete without the object. */
export function Stand({ make, tone, alt, tables, className = "", children }: { make: StandName; tone: string; alt: Both; tables?: string[]; className?: string; children: ReactNode }) {
  const say = useSay();
  const canvas = useRef<HTMLCanvasElement>(null);
  const box = useRef<HTMLElement>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let gone = false;
    let stop = () => {};
    void hold(import("./stand-engine")).catch(() => {});
    const io = new IntersectionObserver(
      ([entry]) => void hold((async () => {
        if (!entry?.isIntersecting) return;
        io.disconnect();
        try {
          const { mountStand } = await import("./stand-engine");
          if (gone) return;
          const made = await mountStand({ canvas: canvas.current!, tone, name: make, tables, still: window.matchMedia(REDUCED).matches });
          if (gone) return made.destroy();
          stop = made.destroy;
          setReady(true);
        } catch (error) {
          console.info("This one stays flat on this device.", error);
        }
      })(), BELOW),
      { rootMargin: "300% 0px" },
    );
    io.observe(box.current!);
    return () => {
      gone = true;
      io.disconnect();
      stop();
    };
    // Which object it is never changes on a page.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <section ref={box} className={`lit stand ${className}`} data-ready={ready || undefined} style={toneStyle(tone)}>
      <div className="stand-view">
        <canvas ref={canvas} role="img" aria-label={say(alt)} />
      </div>
      <div className="in">{children}</div>
    </section>
  );
}
