"use client";

import Image from "next/image";
import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from "react";
import type { results } from "@/content/esports";
import { feels, springs } from "@/lib/spring";
import { REDUCED } from "@/lib/use-media";
import { T, useSay } from "../site";

type Row = (typeof results)[number];
const ratio = ({ width, height }: { width: number; height: number }) => ({ "--r": (width / height).toFixed(3) }) as CSSProperties;

/** The list of results. A press opens a row; on a desk the row’s photo also comes along with the pointer. */
export function Tally({ rows }: { rows: Row[] }) {
  const say = useSay();
  const [open, setOpen] = useState(-1);
  const [over, setOver] = useState(-1);
  const list = useRef<HTMLUListElement>(null);
  const peek = useRef<HTMLDivElement>(null);
  const tops = useRef<number[]>([]);
  const hide = useRef(() => {});

  const items = () => [...list.current!.children] as HTMLElement[];
  const toggle = (i: number) => {
    tops.current = items().map((el) => el.offsetTop);
    hide.current();
    setOpen(open === i ? -1 : i);
  };
  // The rows underneath jump to their new place at once and are then sprung there from the old one.
  useLayoutEffect(() => {
    if (!tops.current.length || window.matchMedia(REDUCED).matches) return;
    items().forEach((el, i) => {
      const from = tops.current[i]! - el.offsetTop;
      if (from) el.animate([{ transform: `translate3d(0, ${from}px, 0)` }, { transform: "none" }], { duration: 620, easing: getComputedStyle(el).getPropertyValue("--spring") || "ease-out" });
    });
  }, [open]);

  useEffect(() => {
    const root = list.current!.parentElement!;
    const card = peek.current!;
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches || window.matchMedia(REDUCED).matches) return;
    let inside = false;
    const s = springs({ x: [0, feels.follow], y: [0, feels.follow], show: [0, feels.release] }, ({ x, y, show }, speed) => {
      const lean = Math.max(-16, Math.min(16, speed.x / 12));
      const tip = Math.max(-14, Math.min(14, speed.y / -70));
      card.style.opacity = Math.min(1, Math.max(0, show * 1.4)).toFixed(3);
      card.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) perspective(900px) rotateX(${tip.toFixed(2)}deg) rotateY(${lean.toFixed(2)}deg) rotate(${(tip * 0.3).toFixed(2)}deg) scale(${(0.82 + show * 0.18).toFixed(3)})`;
    });
    const move = (e: PointerEvent) => {
      const box = root.getBoundingClientRect();
      // It goes up and down with the pointer. Sideways it only leans along, in the gap between the names and the dates.
      const to = { x: box.width * (0.775 + ((e.clientX - box.left) / box.width - 0.5) * 0.05), y: e.clientY - box.top };
      const row = (e.target as Element).closest?.<HTMLElement>("li");
      const has = row?.dataset.photo !== undefined && !row.dataset.open;
      // It appears where the pointer is, not from wherever it was last.
      if (has && !inside) s.set(to);
      inside = has;
      s.to({ ...to, show: has ? 1 : 0 });
      if (row) setOver(items().indexOf(row));
    };
    const leave = (hide.current = () => {
      inside = false;
      s.to({ show: 0 });
    });
    root.addEventListener("pointermove", move);
    root.addEventListener("pointerleave", leave);
    return () => {
      s.stop();
      root.removeEventListener("pointermove", move);
      root.removeEventListener("pointerleave", leave);
    };
  }, []);

  return (
    <div className="tally">
      <ul ref={list}>
        {rows.map((r, i) => {
          const photo = r.photos[0];
          const shown = open === i;
          return (
            <li key={r.event + r.when.en} data-photo={photo ? "" : undefined} data-open={shown || undefined}>
              <button type="button" className="tally-row" aria-expanded={shown} onClick={() => toggle(i)}>
                <strong>
                  <T v={r.rank} />
                </strong>
                <span className="tally-event">{r.event}</span>
                <span>
                  <T v={r.when} />
                </span>
              </button>
              {shown ? (
                <div className="tally-more">
                  <div>
                    <p>
                      <T v={r.what} />
                    </p>
                    <p>
                      <T v={r.detail} />
                    </p>
                  </div>
                  {photo ? <Image src={photo.src} width={photo.width} height={photo.height} alt={say(photo.alt)} sizes="(max-width: 760px) 100vw, 380px" style={ratio(photo)} /> : null}
                </div>
              ) : null}
            </li>
          );
        })}
      </ul>
      <div ref={peek} className="tally-peek" aria-hidden="true">
        {rows.map((r, i) => r.photos[0] && <Image key={r.event} src={r.photos[0].src} width={r.photos[0].width} height={r.photos[0].height} alt="" sizes="380px" data-on={over === i || undefined} style={ratio(r.photos[0])} />)}
      </div>
    </div>
  );
}
