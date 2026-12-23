"use client";

import Image from "next/image";
import { useEffect, useRef, useState, type CSSProperties, type PointerEvent } from "react";
import { T, useSay } from "@/components/site";
import type { seats } from "@/content/demos";

/** Pixels per metre inside the 3D scene. */
const M = 40;
/** The studio from titiket.com’s own model, in metres. */
const SCREEN = { width: 14, height: 6, middle: 4.5 };
const EYE = 1.215;
const FOV = (68 * Math.PI) / 180;
const WALL = 7.7;
const TOP = 9.4;
const DEEP = 21;
/** Browsers shorten long decimals in styles, which React then reports as a mismatch with the server. */
const short = (n: number) => Number(n.toFixed(3));
const seatRed = ["#b23a40", "#8d2b31"];
const grade = (score: number) => (score >= 91 ? 3 : score >= 80 ? 2 : score >= 70 ? 1 : 0);
/** Map units: the front row sits at the top, under the screen. */
const mapY = (z: number) => (z - 6) * 0.92 + 1.7;

export function Seats({ words }: { words: typeof seats }) {
  const say = useSay();
  const { xs, rows } = words;
  const view = useRef<HTMLDivElement>(null);
  const [lens, setLens] = useState(300);
  /** Row index counts from A, at the back. */
  const [at, setAt] = useState({ row: 3, seat: 8 });
  const row = rows[at.row]!;
  const x = xs[at.seat]!;
  const eye = row.floor + EYE;
  const score = row.scores[at.seat]!;
  const neck = Math.round(row.neck[at.seat]!);

  useEffect(() => {
    const el = view.current!;
    const size = new ResizeObserver(() => setLens(el.clientHeight / 2 / Math.tan(FOV / 2)));
    size.observe(el);
    return () => size.disconnect();
  }, []);

  const yaw = Math.atan2(-x, row.z);
  const pitch = Math.atan2(SCREEN.middle - eye, Math.hypot(x, row.z));
  const camera = `translateZ(${lens}px) rotateX(${short(pitch)}rad) rotateY(${short(yaw)}rad) translate3d(${short(-x * M)}px, ${short(eye * M)}px, ${short(-row.z * M)}px)`;

  const choose = (event: PointerEvent<SVGSVGElement>) => {
    const box = event.currentTarget.getBoundingClientRect();
    const px = ((event.clientX - box.left) / box.width) * 13 - 6.5;
    const py = ((event.clientY - box.top) / box.height) * 15;
    const near = (list: number[], v: number) => list.reduce((best, n, i) => (Math.abs(n - v) < Math.abs(list[best]! - v) ? i : best), 0);
    setAt({ row: near(rows.map((r) => mapY(r.z)), py), seat: near(xs, px) });
  };

  const plane = (width: number, height: number, transform: string): CSSProperties => ({ width: width * M, height: height * M, transform: `translate(-50%, -50%) ${transform}` });
  const p = (px: number, py: number, pz: number) => `translate3d(${short(px * M)}px, ${short(-py * M)}px, ${short(pz * M)}px)`;

  return (
    <div className="demo">
      <div className="seats">
        <div ref={view} className="seats-view" style={{ perspective: lens }} role="img" aria-label={say(words.film.alt)}>
          <div className="seats-room" style={{ transform: camera }}>
            <i style={{ ...plane(WALL * 2, TOP, p(0, TOP / 2, -0.05)), background: "#17191f" }} />
            <i style={{ ...plane(DEEP, TOP, `${p(-WALL, TOP / 2, DEEP / 2)} rotateY(90deg)`), background: "#23262e" }} />
            <i style={{ ...plane(DEEP, TOP, `${p(WALL, TOP / 2, DEEP / 2)} rotateY(-90deg)`), background: "#23262e" }} />
            <i style={{ ...plane(WALL * 2, DEEP, `${p(0, TOP, DEEP / 2)} rotateX(90deg)`), background: "#1b1d23" }} />
            <i style={{ ...plane(WALL * 2, 6, `${p(0, 0, 3)} rotateX(90deg)`), background: "#2c2f38" }} />
            <span className="seats-screen" style={plane(SCREEN.width, SCREEN.height, p(0, SCREEN.middle, 0))}>
              <Image src={words.film.src} alt="" width={1280} height={720} sizes="600px" />
            </span>
            {rows.toReversed().map((r, i) => (
              <svg
                key={r.row}
                viewBox="-7.7 -1.05 15.4 1.45"
                style={{ ...plane(WALL * 2, 1.45, p(0, r.floor + 0.325, r.z + 0.35)), visibility: r.z < row.z - 0.1 ? "visible" : "hidden" }}
                aria-hidden="true"
              >
                <path d="M-7.7 0h15.4v.4H-7.7Z" fill="#20222a" />
                {xs.map((sx) => (
                  <g key={sx}>
                    <rect x={sx - 0.28} y={-1} width={0.56} height={1.2} rx={0.14} fill="#20222a" />
                    <rect x={sx - 0.25} y={-0.97} width={0.5} height={1.1} rx={0.12} fill={seatRed[i % 2]} />
                  </g>
                ))}
              </svg>
            ))}
          </div>
        </div>
        <div className="seats-side">
          <p aria-live="polite">
            <b>{score}</b>
            <span>
              <strong>
                <T v={words.seat} /> {row.row}
                {at.seat + 1}: {say(words.grades[grade(score)]!)}
              </strong>
              {neck > 0 ? say(words.neckUp).replace("{n}", String(neck)) : say(words.neckFlat)}
            </span>
          </p>
          <div className="seats-map">
            <svg
              viewBox="-6.5 0 13 15"
              onPointerDown={(event) => {
                event.currentTarget.setPointerCapture(event.pointerId);
                choose(event);
              }}
              onPointerMove={(event) => event.currentTarget.hasPointerCapture(event.pointerId) && choose(event)}
              aria-hidden="true"
            >
              <path d="M-6 .85Q0 .25 6 .85" fill="none" stroke="currentColor" strokeWidth=".16" strokeLinecap="round" />
              {rows.map((r, i) =>
                xs.map((sx, j) => {
                  const on = i === at.row && j === at.seat;
                  return (
                    <rect
                      key={`${r.row}${sx}`}
                      x={sx - 0.22}
                      y={mapY(r.z) - 0.3}
                      width={0.44}
                      height={0.6}
                      rx={0.13}
                      fill={on ? "#fff" : "currentColor"}
                      stroke={on ? "currentColor" : "none"}
                      strokeWidth={0.16}
                      fillOpacity={on ? 1 : 0.16 + (Math.max(0, r.scores[j]! - 50) / 47) ** 2 * 0.64}
                    />
                  );
                }),
              )}
            </svg>
            <input type="range" className="sr-only" aria-label={say(words.row)} aria-valuetext={row.row} min={0} max={rows.length - 1} value={at.row} onChange={(event) => setAt({ ...at, row: Number(event.target.value) })} />
            <input type="range" className="sr-only" aria-label={say(words.number)} min={1} max={xs.length} value={at.seat + 1} onChange={(event) => setAt({ ...at, seat: Number(event.target.value) - 1 })} />
          </div>
        </div>
      </div>
      <p className="note">
        <T v={words.note} />
      </p>
    </div>
  );
}
