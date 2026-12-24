import type { CSSProperties } from "react";
import { T } from "@/components/site";
import type { Both } from "@/content/both";
import { story } from "@/content/story";

type Point = readonly [number, number];
const { route } = story;
/** One degree is one unit. South is down, so the latitude is flipped. */
const [palopo, malang, depok] = route.map(({ lon, lat }) => [lon, -lat] as const) as [Point, Point, Point];
type Curve = readonly [Point, Point, Point, Point];
/** One smooth line: it arrives in Malang and leaves it in the same direction. */
const curves: [Curve, Curve] = [
  [palopo, [palopo[0] - 0.6, palopo[1] + 2.7], [malang[0] + 2.8, malang[1]], malang],
  [malang, [malang[0] - 2.2, malang[1]], [depok[0] + 1.7, depok[1] + 1.1], depok],
];
const n = (value: number) => Number(value.toFixed(3));
const d = ([a, b, c, e]: Curve, move = true) => `${move ? `M${a}` : ""}C${b} ${c} ${e}`;

/** Points along a curve, spaced by distance, so the line and the camera stay together. */
function walk([a, b, c, e]: Curve) {
  const points = Array.from({ length: 241 }, (_, i): Point => {
    const t = i / 240;
    const u = 1 - t;
    const at = (k: 0 | 1) => u * u * u * a[k] + 3 * u * u * t * b[k] + 3 * u * t * t * c[k] + t * t * t * e[k];
    return [at(0), at(1)];
  });
  const far = [0];
  for (let i = 1; i < points.length; i++) far.push(far[i - 1]! + Math.hypot(points[i]![0] - points[i - 1]![0], points[i]![1] - points[i - 1]![1]));
  return (part: number): Point => {
    const goal = part * far.at(-1)!;
    const i = Math.max(1, far.findIndex((f) => f >= goal));
    const k = (goal - far[i - 1]!) / (far[i]! - far[i - 1]! || 1);
    return [points[i - 1]![0] + (points[i]![0] - points[i - 1]![0]) * k, points[i - 1]![1] + (points[i]![1] - points[i - 1]![1]) * k];
  };
}

const clamp = (x: number) => Math.min(1, Math.max(0, x));
const smoother = (x: number) => x * x * x * (x * (x * 6 - 15) + 10);
const frames = (draw: (p: number) => string, count = 32) => Array.from({ length: count + 1 }, (_, i) => `${n((i / count) * 100)}%{${draw(i / count)}}`).join("");

/** The corner of the map the drawing starts from. */
const ORIGIN: Point = [106, 2];
/** The trip takes two thirds of the scroll. The new ground opens in the rest. */
const TRIP = [0.04, 0.68] as const;

/**
 * From one city to the next. The camera leaves with the traveller, pulls back halfway, and lands. Then the city’s dot
 * opens into the ground of the next chapter. All of it is keyframes on the scroll position, worked out here once.
 */
export function Leg({ index, from, to }: { index: 0 | 1; from: string; to: string }) {
  const curve = curves[index];
  const place = walk(curve);
  const trip = (p: number) => smoother(clamp((p - TRIP[0]) / (TRIP[1] - TRIP[0])));
  const away = (p: number) => Math.sin(Math.PI * trip(p));
  const name = `leg${index}`;
  const here = route[index + 1]!;
  const css = [
    `@keyframes ${name}-world{${frames((p) => {
      const [x, y] = place(trip(p));
      return `transform:translate(calc(var(--u)*${n(ORIGIN[0] - x)}),calc(var(--u)*${n(ORIGIN[1] - y)}))`;
    })}}`,
    `@keyframes ${name}-line{${frames((p) => `stroke-dashoffset:${n(1 - trip(p))}`)}}`,
    `@keyframes leg-focus{${frames((p) => `transform:translate(calc(var(--fx) + var(--mx)*${n(away(p))}),calc(var(--fy)*${n(1 - trip(p))} + var(--ty)*${n(trip(p))} + var(--my)*${n(away(p))}))`)}}`,
    `@keyframes leg-zoom{${frames((p) => `transform:scale(${n(1 - 0.42 * away(p))})`)}}`,
  ].join("");
  return (
    <section className="leg" data-scrub="pin" data-leg={index} style={{ background: from, "--leg-to": to, "--name": name } as CSSProperties}>
      <div className="leg-stage">
        <div className="leg-ground scrub" />
        <div className="leg-focus scrub">
          <div className="leg-zoom scrub">
            <div className="leg-world scrub" style={{ animationName: `${name}-world`, "--x": n(ORIGIN[0] - curve[3][0]), "--y": n(ORIGIN[1] - curve[3][1]) } as CSSProperties}>
              <svg viewBox={`${ORIGIN} 15 7`} aria-hidden="true">
                <path className="route-plan" d={d(curves[0]) + d(curves[1], false)} />
                <path className="route-line scrub" pathLength={1} style={{ animationName: `${name}-line` }} d={d(curve)} />
              </svg>
              {route.map((city, i) => (
                <div key={city.id} className="leg-city" data-under={i === 1 ? "" : undefined} aria-hidden={city !== here || undefined} style={{ left: `calc(var(--u)*${n(city.lon - ORIGIN[0])})`, top: `calc(var(--u)*${n(-city.lat - ORIGIN[1])})` }}>
                  <p className="lead">{i ? <T v={city.why} /> : null}</p>
                  {city === here ? <h2>{city.name}</h2> : <p className="leg-name">{city.name}</p>}
                </div>
              ))}
            </div>
          </div>
          <i className="leg-head" aria-hidden="true" />
        </div>
      </div>
      <span id={here.id} className="leg-arrive" />
      <style>{css}</style>
    </section>
  );
}

const LEFT = depok[0];
const TOP = palopo[1];
const WIDE = palopo[0] - depok[0];
const HIGH = malang[1] - palopo[1];

/** The whole trip at the top of the page. Each name goes to its chapter. */
export const Route = ({ label }: { label: Both }) => (
  <nav className="route" aria-labelledby="route" style={{ aspectRatio: `${n(WIDE)} / ${n(HIGH)}` }}>
    <span id="route" className="sr-only">
      <T v={label} />
    </span>
    <svg viewBox={`${n(LEFT)} ${n(TOP)} ${n(WIDE)} ${n(HIGH)}`} aria-hidden="true">
      <path className="route-plan" d={d(curves[0]) + d(curves[1], false)} />
      <path className="route-line" pathLength={1} d={d(curves[0]) + d(curves[1], false)} />
    </svg>
    {route.map((city) => (
      <a key={city.id} href={`#${city.id}`} className="route-stop" data-stop={city.id} style={{ left: `${n(((city.lon - LEFT) / WIDE) * 100)}%`, top: `${n(((-city.lat - TOP) / HIGH) * 100)}%` }}>
        <i aria-hidden="true" />
        <span className="h2">{city.name}</span>
      </a>
    ))}
  </nav>
);

/** Two results, and the line between them. Nothing is claimed about the exams in between. */
export const Climb = ({ marks, source }: { marks: { value: Both; label: Both }[]; source: Both }) => (
  <div className="climb" data-scrub="cover">
    <dl>
      {marks.map((m) => (
        <div key={m.label.en}>
          <dt>
            <T v={m.label} />
          </dt>
          <dd>
            <T v={m.value} />
          </dd>
        </div>
      ))}
    </dl>
    <div className="climb-chart" aria-hidden="true">
      <svg viewBox="0 0 100 100" preserveAspectRatio="none">
        <path className="climb-plan" d="M0 100C42 98 62 60 100 0" />
      </svg>
      <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="climb-line scrub">
        <path d="M0 100C42 98 62 60 100 0" />
      </svg>
      <i />
      <i className="scrub" />
    </div>
    <p className="note">
      <T v={source} />
    </p>
  </div>
);
