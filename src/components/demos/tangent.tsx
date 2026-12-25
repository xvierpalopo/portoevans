"use client";

import { useEffect, useRef, useState, type CSSProperties, type PointerEvent } from "react";
import { T, useSay, useSite } from "@/components/site";
import type { degree } from "@/content/degree";
import { Flick, springs } from "@/lib/spring";
import { REDUCED } from "@/lib/use-media";

/** A value and its derivative, carried together. This is forward-mode automatic differentiation. */
type Dual = readonly [value: number, slope: number];
const sin = ([v, d]: Dual): Dual => [Math.sin(v), Math.cos(v) * d];
const scale = ([v, d]: Dual, k: number): Dual => [v * k, d * k];
const plus = (a: Dual, b: Dual): Dual => [a[0] + b[0], a[1] + b[1]];
/** f(x) = sin x + ½ sin(2.3x) */
const f = (x: number) => plus(sin([x, 1]), scale(sin(scale([x, 1], 2.3)), 0.5));

const STEPS = 200;
/** The line climbs from here, so it stays clear of the number in the upper left corner. */
const START = 0.75;
/** A thousand times closer. */
const MOST = 3;

/** Squared paper at one scale. It fades in once its squares are big enough to see, so zooming never runs out of paper. */
function squares(at: number, y: number, unit: number, w: number, h: number, level: number) {
  const size = unit / 10 ** level;
  if (size < 14 || size > w * 3) return null;
  const left = w / 2 - (at / 10 ** -level - Math.floor(at / 10 ** -level)) * size;
  const top = h / 2 + (y / 10 ** -level - Math.floor(y / 10 ** -level)) * size;
  let d = "";
  for (let x = left - Math.ceil(left / size) * size; x < w; x += size) d += `M${x.toFixed(1)} 0V${h}`;
  for (let v = top - Math.ceil(top / size) * size; v < h; v += size) d += `M0 ${v.toFixed(1)}H${w}`;
  return <path key={level} d={d} className="bend-grid" style={{ opacity: Math.min(1, (size - 14) / 160) }} />;
}

/** The first idea of the calculus course: zoom into a curve and it turns into its own tangent. Scrolling zooms, and so does a hand. */
export function Tangent({ words }: { words: (typeof degree)["zoom"] }) {
  const say = useSay();
  const { lang } = useSite();
  const grab = useRef<{ x: number; at: number; flick: Flick } | null>(null);
  const [at, setAt] = useState(START);
  const [power, setPower] = useState(0);
  const [{ w, h }, setSize] = useState({ w: 1440, h: 900 });
  const track = useRef<HTMLDivElement>(null);
  const picture = useRef<SVGSVGElement>(null);
  /** Someone has the slider or the picture. Scrolling leaves it alone until they have gone past. */
  const held = useRef(false);
  const glide = useRef<ReturnType<typeof springs<"x">> | null>(null);

  useEffect(() => {
    const watch = new ResizeObserver(([entry]) => setSize({ w: entry!.contentRect.width, h: entry!.contentRect.height }));
    watch.observe(picture.current!);
    const slide = (glide.current = springs({ x: [START, { response: 0.9, damping: 1 }] }, ({ x }) => setAt(x)));
    return () => {
      watch.disconnect();
      slide.stop();
    };
  }, []);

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
  const unit = (w / (w > 760 ? 9 : 5)) * zoom;
  const [y, slope] = f(at);
  const curve = Array.from({ length: STEPS + 1 }, (_, i) => {
    const px = (i / STEPS) * w;
    return `${i ? "L" : "M"}${px.toFixed(1)} ${(h / 2 - (f(at + (px - w / 2) / unit)[0] - y) * unit).toFixed(2)}`;
  }).join("");
  const rise = (w / 2) * slope;
  // What a model reads off this point: which way is down. It shows once the curve is as good as straight.
  const flat = Math.abs(slope) < 0.04;
  const told = zoom < 6 ? words.bent : zoom < 60 ? words.almost : flat ? words.flat : slope > 0 ? words.left : words.right;
  const sure = flat ? 0 : Math.min(1, Math.max(0, (zoom - 40) / 60));
  const tilt = Math.atan2(slope, 1);
  const step = Math.min(w * 0.24, 190) * (slope > 0 ? -1 : 1);
  const inside = (x: number) => Math.min(9, Math.max(-9, x));

  const drop = (event: PointerEvent) => {
    const from = grab.current;
    grab.current = null;
    if (!from) return;
    from.flick.add(event.nativeEvent);
    const speed = -from.flick.speed(event.nativeEvent.timeStamp).x / unit;
    glide.current?.to({ x: inside(at + speed * 0.28) }, { x: speed });
  };

  return (
    <div ref={track} className="bend-track">
      <figure className="bend-pin">
        <svg
          ref={picture}
          role="img"
          aria-label={say(words.alt)}
          onPointerDown={(event) => {
            event.currentTarget.setPointerCapture(event.pointerId);
            held.current = true;
            glide.current?.stop();
            grab.current = { x: event.clientX, at, flick: new Flick() };
            grab.current.flick.add(event.nativeEvent);
          }}
          onPointerMove={(event) => {
            const from = grab.current;
            if (!from) return;
            from.flick.add(event.nativeEvent);
            glide.current?.set({ x: inside(from.at - (event.clientX - from.x) / unit) });
          }}
          onPointerUp={drop}
          onPointerCancel={() => (grab.current = null)}
        >
          {[0, 1, 2, 3, 4].map((level) => squares(at, y, unit, w, h, level))}
          <path d={curve} className="bend-shade" />
          <path d={`M0 ${h / 2 + rise}L${w} ${h / 2 - rise}`} className="bend-line" />
          <path d={curve} className="bend-curve" />
          <g className="bend-step" style={{ opacity: sure }} transform={`translate(${w / 2} ${h / 2}) rotate(${(-tilt * 180) / Math.PI})`}>
            <path d={`M${Math.sign(step) * 24} 0H${step}M${step - Math.sign(step) * 20} -17L${step} 0L${step - Math.sign(step) * 20} 17`} />
          </g>
          <circle cx={w / 2} cy={h / 2} r="11" />
        </svg>
        <figcaption className="wrap">
          <label>
            <span>
              <T v={words.label} />
            </span>
            <strong>{Math.round(zoom).toLocaleString(lang === "id" ? "id-ID" : "en-GB")}×</strong>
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
          <div className="bend-told">
            <p className="h2" aria-live="polite">
              <T v={told} />
            </p>
            <p>
              <T v={words.slope} />: {number(slope.toFixed(2))}
            </p>
          </div>
        </figcaption>
      </figure>
    </div>
  );
}
