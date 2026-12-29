"use client";

import { useEffect, useRef, useState, type CSSProperties, type PointerEvent } from "react";
import { Bar } from "@/components/bar";
import { Block } from "@/components/lit";
import { Photo } from "@/components/media";
import { Go, T } from "@/components/site";
import type { Both, Photograph } from "@/content/both";
import type { Recording } from "@/content/recordings";
import { feels, springs } from "@/lib/spring";
import { toneStyle } from "@/lib/tones";
import { wheelSteps } from "@/lib/steps";
import { PHONE, REDUCED, tick } from "@/lib/use-media";
import { Reel } from "./film";

export type Entry = { slug: string; name: Both; kind: Both; line: Both; size: CSSProperties; film: Pick<Recording, "wide" | "tall"> | null; cover?: Omit<Photograph, "caption"> | null };

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const smooth = (t: number) => t * t * (3 - 2 * t);
/** Scrolling rests on each project and moves briskly to the next one. */
const rest = (raw: number) => Math.floor(raw) + smooth(clamp((raw - Math.floor(raw) - 0.2) / 0.6));

/**
 * All the work in one place. On a wide screen the list holds still and one name is always up front: scrolling walks
 * through them, the pointer picks one, and the light, the size and the film all ride on the same spring. On a phone
 * every project is a full screen, and each slides over the one before. The links are plain links either way.
 */
export function Catalogue({ items, title, lead, extra }: { items: Entry[]; title: Both; lead: Both; extra: string[] }) {
  const track = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const list = useRef<HTMLUListElement>(null);
  const move = useRef<{ pick(i: number): void; over(e: PointerEvent): void } | null>(null);
  const [on, setOn] = useState(0);

  useEffect(() => {
    const phone = window.matchMedia(PHONE);
    let stop = () => {};
    const start = () => {
      stop();
      stop = (phone.matches ? stack : reel)();
    };

    /** Phones: the set that covers most of the screen is the one that plays. */
    function stack() {
      const sets = [...list.current!.children] as HTMLElement[];
      let frame = 0;
      const look = () => {
        frame = 0;
        const half = window.innerHeight * 0.55;
        let i = sets.length - 1;
        while (i > 0 && sets[i]!.getBoundingClientRect().top > half) i--;
        setOn(i);
      };
      const ask = () => void (frame ||= requestAnimationFrame(look));
      look();
      window.addEventListener("scroll", ask, { passive: true });
      return () => {
        cancelAnimationFrame(frame);
        window.removeEventListener("scroll", ask);
      };
    }

    function reel() {
      const n = items.length;
      const el = stage.current!;
      const box = list.current!;
      const sets = ([...box.children] as HTMLElement[]).map((li) => ({
        light: li.querySelector<HTMLElement>(".cat-light")!,
        name: li.querySelector<HTMLElement>(".cat-name")!,
        words: li.querySelector<HTMLElement>(".cat-words")!,
        film: li.querySelector<HTMLElement>(".cat-film")!,
      }));
      const calm = window.matchMedia(REDUCED).matches;
      const type = ([...box.children] as HTMLElement[]).map(({ style }) => ({ ems: Number(style.getPropertyValue("--ems")), lead: Number(style.getPropertyValue("--in")) }));
      let H = 0;
      let small = 0;
      let big = 0;
      let left = 0;
      let sizes: number[] = [];
      let goal = -1;
      let hush = 0;
      let mute = 0;
      let moved = { x: -1, y: -1 };
      const weight = (i: number, f: number) => smooth(clamp(1 - Math.abs(i - f)));

      const s = springs({ f: [0, { response: 0.5, damping: 0.84 }] }, ({ f }) => {
        let y = 0;
        sets.forEach((set, i) => {
          const w = weight(i, f);
          const d = i - f;
          const size = sizes[i]!;
          const k = (small * 0.7) / size;
          const scale = k + (1 - k) * w;
          const top = y + (small - small * 0.7) / 2 + w * (big * 0.03);
          // The type starts a hair inside its box. At every size it steps back by that much.
          set.name.style.transform = `translate3d(${(-type[i]!.lead * size * scale).toFixed(2)}px, ${top.toFixed(2)}px, 0) scale(${scale.toFixed(4)})`;
          set.name.style.opacity = (0.6 + 0.4 * w).toFixed(3);
          const shown = clamp((w - 0.55) / 0.45);
          set.words.style.transform = `translate3d(0, ${(top + size * 1.02 + 10 + (1 - shown) * 16).toFixed(2)}px, 0)`;
          set.words.style.opacity = shown.toFixed(3);
          y += small + (big - small) * w;
          // Every light sits above the one before it, so only the newer one has to come up.
          set.light.style.opacity = clamp(1 + f - i).toFixed(3);
          set.light.style.visibility = f - i >= 1 || i - f >= 1 ? "hidden" : "visible";
          const away = Math.min(1, Math.abs(d));
          set.film.style.transform = `translate3d(${(away * 5).toFixed(2)}%, ${(d * 74).toFixed(2)}%, 0) rotate(${(d * 7).toFixed(3)}deg) scale(${(1 - away * 0.3).toFixed(4)})`;
          set.film.style.opacity = clamp(1.7 - away * 2).toFixed(3);
          set.film.style.visibility = away > 0.85 ? "hidden" : "visible";
          set.film.style.zIndex = String(10 - Math.round(away * 10));
        });
      });

      const measure = () => {
        const { height, width } = box.getBoundingClientRect();
        H = height;
        small = clamp(H * 0.077, 30, 62);
        big = H - small * (n - 1);
        // The name in front never runs under the film.
        left = width * 0.47;
        sizes = type.map(({ ems }) => Math.min(big * 0.62, left / ems, 210));
        sets.forEach((set, i) => (set.name.style.fontSize = `${sizes[i]!.toFixed(1)}px`));
        s.set({ f: s.all.f.x });
      };

      const send = (f: number) => (calm ? s.set({ f: Math.round(f) }) : s.to({ f }));
      const choose = (i: number) => {
        if (i === goal) return;
        goal = i;
        setOn(i);
      };
      const room = () => track.current!.offsetHeight - el.offsetHeight;
      const onScroll = () => {
        if (performance.now() < hush) return;
        const raw = clamp(-track.current!.getBoundingClientRect().top / Math.max(1, room())) * (n - 1);
        send(rest(raw));
        choose(Math.round(raw));
      };
      /** Puts a project up front, and the page at the same place in the list, so scrolling goes on from there. */
      const pick = (i: number, swiped = false) => {
        if (i === goal && !swiped) return;
        // While a swipe settles, the pointer lying on the list doesn’t choose anything.
        if (swiped) mute = performance.now() + 700;
        tick();
        choose(i);
        send(i);
        const top = track.current!.getBoundingClientRect().top;
        if (top > 1 || -top > room() + 1) return;
        hush = performance.now() + 160;
        window.scrollTo({ top: window.scrollY + top + (room() * i) / (n - 1), behavior: "instant" });
      };
      move.current = {
        pick,
        over(e) {
          // The list also moves under a pointer that lies still. Only a hand counts.
          if (e.pointerType !== "mouse" || (e.clientX === moved.x && e.clientY === moved.y)) return;
          moved = { x: e.clientX, y: e.clientY };
          if (performance.now() < mute) return;
          const { top, left: x } = box.getBoundingClientRect();
          if (e.clientX - x > left + 24) return;
          let y = e.clientY - top;
          if (y < 0 || y > H) return;
          let i = 0;
          while (i < n - 1 && y > (i === goal ? big : small)) y -= i++ === goal ? big : small;
          pick(i);
        },
      };

      el.dataset.live = "";
      measure();
      onScroll();
      s.set({ f: Math.round(s.all.f.to) });
      const ro = new ResizeObserver(measure);
      ro.observe(box);
      window.addEventListener("scroll", onScroll, { passive: true });
      const unwheel = wheelSteps({ track: track.current!, pin: el, count: n, go: (i) => pick(i, true) });
      return () => {
        s.stop();
        unwheel();
        ro.disconnect();
        window.removeEventListener("scroll", onScroll);
        move.current = null;
        delete el.dataset.live;
        for (const set of sets) for (const part of Object.values(set)) part.removeAttribute("style");
      };
    }

    start();
    phone.addEventListener("change", start);
    return () => {
      stop();
      phone.removeEventListener("change", start);
    };
  }, [items]);

  // The whole picture leans a little towards the mouse.
  useEffect(() => {
    const el = stage.current!;
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches || window.matchMedia(REDUCED).matches) return;
    const s = springs({ x: [0, feels.follow], y: [0, feels.follow] }, ({ x, y }) => {
      el.style.setProperty("--ty", (x * 5).toFixed(2));
      el.style.setProperty("--tx", (-y * 4).toFixed(2));
      el.style.setProperty("--gx", (x * -34).toFixed(1));
      el.style.setProperty("--gy", (y * -34).toFixed(1));
    });
    const lean = (e: globalThis.PointerEvent) => s.to({ x: (e.clientX / window.innerWidth) * 2 - 1, y: (e.clientY / window.innerHeight) * 2 - 1 });
    el.addEventListener("pointermove", lean, { passive: true });
    return () => {
      s.stop();
      el.removeEventListener("pointermove", lean);
    };
  }, []);

  return (
    <section ref={track} className="cat" style={{ ...toneStyle(items[0]!.slug), "--n": items.length } as CSSProperties}>
      <div ref={stage} className="cat-stage" onPointerMove={(e) => move.current?.over(e)}>
        <div className="cat-top">
          <Bar />
          <div className="cat-head">
            <h1>
              <T v={title} />
            </h1>
            <p>
              <T v={lead} />
            </p>
          </div>
        </div>
        {/* On phones each set steps back while the next one comes over it, on the next one’s own way in. */}
        <ul ref={list} style={{ timelineScope: items.map((_, i) => `--set-${i}`).join(", ") } as CSSProperties}>
          {items.map(({ slug, name, kind, line, size, film, cover }, i) => (
            <li key={slug} data-on={i === on || undefined} style={{ ...toneStyle(slug), ...size, viewTimelineName: `--set-${i}` } as CSSProperties}>
              <i className="cat-light lit" aria-hidden="true" />
              <Go to="work" slug={slug} className="cat-go" style={{ animationTimeline: `--set-${i + 1}` } as CSSProperties} onFocus={(e) => e.currentTarget.matches(":focus-visible") && move.current?.pick(i)}>
                <span className="cat-name">
                  <T v={name} />
                </span>{" "}
                <span className="cat-words">
                  <strong>
                    <T v={kind} />
                  </strong>{" "}
                  <span>
                    <T v={line} />
                  </span>
                </span>
                <span className="cat-film" data-screen>
                  {film ? (
                    <Block tilt={0}>
                      <Reel film={film} on={i === on} near={Math.abs(i - on) < 2} eager={!i} />
                    </Block>
                  ) : cover ? (
                    <Block tilt={0} className="cat-cover">
                      <Photo {...cover} sizes="(max-width: 760px) 100vw, 48vw" />
                    </Block>
                  ) : (
                    <span className="cat-names" aria-hidden="true">
                      {extra.map((word) => (
                        <span key={word}>{word}</span>
                      ))}
                    </span>
                  )}
                </span>
              </Go>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
