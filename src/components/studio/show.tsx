"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import type { Both } from "@/content/both";
import { hold } from "@/lib/ready";
import { toneStyle } from "@/lib/tones";
import { REDUCED, useMedia } from "@/lib/use-media";
import { Go, Out, T, useSay } from "../site";
import type { Act, Show as Engine } from "./show-engine";
import "./show.css";

export type Item = Act & { line: Both; hint: Both; link: { label: Both; href: string } | null };

/** Five projects in one studio. The engine draws; this holds the words, the links and the buttons. */
export function Show({ items, see, label }: { items: Item[]; see: Both; label: Both }) {
  const say = useSay();
  const track = useRef<HTMLElement>(null);
  const pin = useRef<HTMLDivElement>(null);
  const doors = useRef<(HTMLElement | null)[]>([]);
  const engine = useRef<Engine | null>(null);
  const [on, setOn] = useState(0);
  const [ready, setReady] = useState(false);
  const still = useMedia(REDUCED);

  useEffect(() => {
    let gone = false;
    // A canvas that has given its context back can’t be used again, so every start gets a new one.
    const canvas = document.createElement("canvas");
    canvas.setAttribute("aria-hidden", "true");
    pin.current!.prepend(canvas);
    const start = async () => {
      try {
        const { mountShow } = await import("./show-engine");
        if (gone) return;
        const made = await mountShow({ canvas, track: track.current!, pin: pin.current!, acts: items, doors: doors.current, still, onAct: setOn });
        if (gone) return made.destroy();
        engine.current = made;
        setReady(true);
      } catch (error) {
        // Without WebGL the headings, the words and the links are all still here.
        console.info("The studio stays closed on this device.", error);
      }
    };
    // The code comes along with the page. The films and the scene wait until the visitor is on the way down.
    void hold(import("./show-engine")).catch(() => {});
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return;
        io.disconnect();
        void start();
      },
      { rootMargin: "150% 0px" },
    );
    io.observe(track.current!);
    return () => {
      gone = true;
      io.disconnect();
      engine.current?.destroy();
      engine.current = null;
      canvas.remove();
      setReady(false);
    };
  }, [items, still]);

  return (
    <section ref={track} className="show" data-ready={ready || undefined} aria-label={say(label)} style={{ ...toneStyle(items[0]!.slug), "--n": items.length } as CSSProperties}>
      <div ref={pin} className="show-pin grain">
        {items.map(({ slug, name, line, hint, link }, i) => (
          <div key={slug} data-slug={slug}>
            <Go
              ref={(el) => void (doors.current[i] = el)}
              className="show-door"
              data-on={on === i || undefined}
              data-screen
              to="work"
              slug={slug}
              tabIndex={-1}
              aria-hidden="true"
              draggable={false}
            />
            <article className="show-act" data-on={on === i || undefined} style={toneStyle(slug)}>
              <h3 className="show-name h2">{name}</h3>
              <div>
                <p className="lead">
                  <T v={line} />
                </p>
                <p>
                  <T v={hint} />
                </p>
              </div>
              <div className="row">
                <Go className="btn btn-key" to="work" slug={slug} spot={() => doors.current[i]?.getBoundingClientRect() && box(doors.current[i]!)}>
                  <T v={see} />
                </Go>
                {link ? (
                  <Out className="btn btn-line" href={link.href}>
                    <T v={link.label} />
                  </Out>
                ) : null}
              </div>
            </article>
          </div>
        ))}
        <nav className="show-rail" aria-label={say(label)}>
          {items.map(({ slug, name }, i) => (
            <button key={slug} type="button" aria-current={on === i || undefined} onClick={() => engine.current?.go(i)}>
              {name}
            </button>
          ))}
        </nav>
      </div>
    </section>
  );
}

const box = (el: HTMLElement) => {
  const { x, y, width: w, height: h } = el.getBoundingClientRect();
  return { x, y, w, h };
};
