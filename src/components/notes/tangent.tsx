"use client";

import { useRef, useState, type CSSProperties, type PointerEvent } from "react";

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
const tidy = (v: number) => (v >= 0.01 ? v.toFixed(2) : v.toExponential(0).replace(/e-(\d+)/, " × 10⁻$1").replace(/\d+$/, (n) => [...n].map((c) => "⁰¹²³⁴⁵⁶⁷⁸⁹"[Number(c)]).join("")));

/** The first idea of the calculus course, to hold: zoom into a curve and it turns into its own tangent. */
export function Tangent() {
  const grab = useRef<{ x: number; at: number } | null>(null);
  const [at, setAt] = useState(1.1);
  const [power, setPower] = useState(0);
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
    const width = event.currentTarget.getBoundingClientRect().width;
    const dx = ((event.clientX - grab.current.x) / width) * W;
    setAt(Math.min(9, Math.max(-9, grab.current.at - dx / unit)));
  };

  return (
    <figure className="tangent on-ink">
      <svg
        viewBox={`0 0 ${W} ${H}`}
        role="img"
        aria-label={`A wavy curve and its tangent line, magnified ${Math.round(zoom)} times`}
        onPointerDown={(event) => {
          event.currentTarget.setPointerCapture(event.pointerId);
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
          <span className="flex justify-between gap-4">
            <span className="font-semibold">Zoom</span> <span>{Math.round(zoom).toLocaleString("en-GB")}×</span>
          </span>
          <input
            type="range"
            min={0}
            max={3}
            step={0.01}
            value={power}
            style={{ "--value": `${(power / 3) * 100}%` } as CSSProperties}
            onChange={(event) => setPower(Number(event.target.value))}
          />
        </label>
        <dl>
          <div>
            <dt className="t-small quiet">Slope here</dt> <dd className="t-2">{slope.toFixed(3)}</dd>
          </div>
          <div>
            <dt className="t-small quiet">Curve minus line, at the edge</dt> <dd className="t-2">{tidy(gap)}</dd>
          </div>
        </dl>
      </figcaption>
    </figure>
  );
}
