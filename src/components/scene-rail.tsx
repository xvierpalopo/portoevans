"use client";

import { useEffect, useState } from "react";

type Scene = { id: string; label: string };

/** A small edit timeline for the home page. It stays out of the hero, where the ribbon already is the timeline. */
export function SceneRail({ scenes }: { scenes: Scene[] }) {
  const [current, setCurrent] = useState<string | null>(null);

  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          const id = entry.target.id;
          setCurrent((now) => (entry.isIntersecting ? id : now === id ? null : now));
        }
      },
      { rootMargin: "-50% 0px -50% 0px" },
    );
    for (const { id } of scenes) {
      const el = document.getElementById(id);
      if (el) io.observe(el);
    }
    return () => io.disconnect();
  }, [scenes]);

  return (
    <nav aria-label="On this page" className="rail" data-on={current !== null || undefined} inert={current === null}>
      <ol>
        {scenes.map(({ id, label }) => (
          <li key={id}>
            <a href={`#${id}`} aria-current={current === id ? "location" : undefined}>
              <span className="rail-label">{label}</span>
            </a>
          </li>
        ))}
      </ol>
    </nav>
  );
}
