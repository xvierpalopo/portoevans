"use client";

import { useEffect, useRef, useState, type CSSProperties, type PointerEvent } from "react";
import { T, useSay, useSite } from "@/components/site";
import type { degree } from "@/content/degree";
import { REDUCED } from "@/lib/use-media";

/** A value and its derivative, carried together. This is forward-mode automatic differentiation. */
type Dual = readonly [value: number, slope: number];
const sin = ([v, d]: Dual): Dual => [Math.sin(v), Math.cos(v) * d];
const scale = ([v, d]: Dual, k: number): Dual => [v * k, d * k];
const plus = (a: Dual, b: Dual): Dual => [a[0] + b[0], a[1] + b[1]];
/** f(x) = sin x + ½ sin(2.3x) */
const f = (x: number) => plus(sin([x, 1]), scale(sin(scale([x, 1], 2.3)), 0.5));

const W = 640;
const H = 400;
const SPAN = 9;
const STEPS = 160;
/** A thousand times closer. */
const MOST = 3;
const tidy = (v: number) => (v >= 0.01 ? v.toFixed(2) : v.toExponential(0).replace(/e-(\d+)/, " × 10⁻$1").replace(/\d+$/, (n) => [...n].map((c) => "⁰¹²³⁴⁵⁶⁷⁸⁹"[Number(c)]).join("")));

/** The first idea of the calculus course: zoom into a curve and it turns into its own tangent. Scrolling zooms, and so does a hand. */
export function Tangent({ words }: { words: (typeof degree)["zoom"] }) {
  const say = useSay();
  const { lang } = useSite();
  const grab = useRef<{ x: number; at: number } | null>(null);
  const [at, setAt] = useState(1.1);
  const [power, setPower] = useState(0);
  const track = useRef<HTMLDivElement>(null);
  /** Someone has the slider or the picture. Scrolling leaves it alone until they have gone past. */
  const held = useRef(false);

  // The picture stands still for a moment while the page goes by, and that distance is the zoom.
  useEffect(() => {
    if (window.matchMedia(REDUCED).matches) return;
    let frame = 0;
    let shown = 0;
    const draw = () => {
      frame = 0;
      const box = track.current!;
      const figure = box.firstElementChild as HTMLElement;
      const { top, height } = box.getBoundingClientRect();
      if (top > window.innerHeight || top + height < 0) {
        held.current = false;
        return;
      }
      if (held.current) return;
      const pin = parseFloat(getComputedStyle(figure).top) || 0;
      const p = Math.min(1, Math.max(0, (pin - top) / Math.max(1, height - figure.offsetHeight)));
      // Slow at both ends, so the start and the straight line each get a moment.
      const to = p * p * (3 - 2 * p) * MOST;
      shown += (to - shown) * 0.22;
      if (Math.abs(to - shown) < 0.002) shown = to;
      else frame = requestAnimationFrame(draw);
      setPower(shown);
    };
    const ask = () => void (frame ||= requestAnimationFrame(draw));
    ask();
    window.addEventListener("scroll", ask, { passive: true });
    window.addEventListener("resize", ask);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", ask);
      window.removeEventListener("resize", ask);
    };
  }, []);

  const number = (v: string) => (lang === "id" ? v.replace(".", ",") : v).replace(/^-/, "−");
  const zoom = 10 ** power;
  const unit = (W / SPAN) * zoom;
  const [y, slope] = f(at);

  const curve = Array.from({ length: STEPS + 1 }, (_, i) => {
    const px = (i / STEPS) * W;
    const x = at + (px - W / 2) / unit;
    return `${i ? "L" : "M"}${px.toFixed(1)} ${(H / 2 - (f(x)[0] - y) * unit).toFixed(2)}`;
  }).join("");
  const rise = (W / 2) * slope;
  const reach = W / 2 / unit;
  const gap = Math.max(Math.abs(f(at + reach)[0] - (y + slope * reach)), Math.abs(f(at - reach)[0] - (y - slope * reach)));

  const move = (event: PointerEvent<SVGSVGElement>) => {
    if (!grab.current) return;
    // The drawing fills its frame, so its own scale says how far a finger went.
    const dx = (event.clientX - grab.current.x) / event.currentTarget.getScreenCTM()!.a;
    setAt(Math.min(9, Math.max(-9, grab.current.at - dx / unit)));
  };

  return (
    <div ref={track} className="tangent-track">
      <figure className="tangent">
        <svg
          viewBox={`0 0 ${W} ${H}`}
          preserveAspectRatio="xMidYMid slice"
          role="img"
          aria-label={say(words.alt)}
          onPointerDown={(event) => {
            event.currentTarget.setPointerCapture(event.pointerId);
            held.current = true;
            grab.current = { x: event.clientX, at };
          }}
          onPointerMove={move}
          onPointerUp={() => (grab.current = null)}
          onPointerCancel={() => (grab.current = null)}
        >
          <path d={curve} className="tangent-curve" />
          <path d={`M0 ${H / 2 + rise}L${W} ${H / 2 - rise}`} className="tangent-line" />
          <circle cx={W / 2} cy={H / 2} r="8" />
        </svg>
        <figcaption>
          <label>
            <span>
              <T v={words.label} /> {Math.round(zoom).toLocaleString(lang === "id" ? "id-ID" : "en-GB")}×
            </span>
            <input
              type="range"
              min={0}
              max={MOST}
              step={0.01}
              value={power}
              style={{ "--value": `${(power / MOST) * 100}%` } as CSSProperties}
              onChange={(event) => {
                held.current = true;
                setPower(Number(event.target.value));
              }}
            />
          </label>
          <dl>
            <div>
              <dt>
                <T v={words.slope} />
              </dt>{" "}
              <dd>{number(slope.toFixed(3))}</dd>
            </div>
            <div>
              <dt>
                <T v={words.gap} />
              </dt>{" "}
              <dd>{number(tidy(gap))}</dd>
            </div>
          </dl>
        </figcaption>
      </figure>
    </div>
  );
}
