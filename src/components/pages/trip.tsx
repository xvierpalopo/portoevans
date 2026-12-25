"use client";

import { useEffect, useRef } from "react";
import { hold } from "@/lib/ready";
import { REDUCED } from "@/lib/use-media";
import type { City } from "./trip-engine";

/**
 * The canvas behind the whole page. It holds still while the page moves over it, and shows wherever a section has
 * `data-hours`. Without WebGL, and for people who asked for less movement, the names in those sections stay plain type.
 */
export function Trip({ cities }: { cities: City[] }) {
  const view = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (window.matchMedia(REDUCED).matches) return;
    const root = view.current!.closest<HTMLElement>(".trip")!;
    // Made here and not in the markup: a canvas whose context was given back can’t be used a second time.
    const canvas = document.createElement("canvas");
    view.current!.append(canvas);
    let gone = false;
    let engine: { destroy: () => void } | undefined;
    void hold(
      (async () => {
        try {
          const { mountTrip } = await import("./trip-engine");
          if (gone) return;
          engine = await mountTrip({ root, canvas, cities });
          if (gone) return engine.destroy();
          root.dataset.ready = "";
        } catch (error) {
          console.info("The sun stays where it is on this device.", error);
        }
      })(),
    );
    return () => {
      gone = true;
      delete root.dataset.ready;
      engine?.destroy();
      canvas.remove();
    };
  }, [cities]);
  return (
    <div className="trip-world" aria-hidden="true">
      <div ref={view} className="trip-view" />
    </div>
  );
}
