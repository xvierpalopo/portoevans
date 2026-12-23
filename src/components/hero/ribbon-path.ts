import { CatmullRomCurve3, Vector3 } from "three";

const SAMPLES = 1000;
const CONTROL = 160;
const PHASE_IN = -1.45;
const PHASE_OUT = Math.PI * 2 + 1.2;
/** Where the first card waits before anyone scrolls: far side, about to turn. */
const OPEN_PHASE = Math.PI * 0.4;
/** Where cards leave the rail: receding after the close pass on the left. */
const PEEL_PHASE = Math.PI * 1.7;

const NEAR = 4;
const SIDE = 7.4;
const FAR = 14.5;

export type RibbonPath = {
  length: number;
  openAt: number;
  peelAt: number;
  sample(distance: number, point: Vector3, tangent: Vector3): void;
};

/**
 * One turn and a bit around the viewer. The strip enters low on the left, runs
 * far behind the stage, crosses close to the lens at eye level, then climbs away.
 * `tanX` and `tanY` are the half-angles of the camera, so the turns always sit
 * just inside the frame whatever the aspect ratio.
 */
export function createRibbonPath(tanX: number, tanY: number): RibbonPath {
  // Tall screens have height to spare, and the copy needs the lower part of it.
  const tall = tanY > tanX;
  const rise = tall ? 0.3 : 0.7;
  const zoom = tall ? 0.78 : 1;
  const control: Vector3[] = [];
  for (let i = 0; i <= CONTROL; i++) {
    const t = i / CONTROL;
    const phase = PHASE_IN + (PHASE_OUT - PHASE_IN) * t;
    const facing = Math.cos(phase);
    const depth = zoom * (facing > 0 ? SIDE + (FAR - SIDE) * facing ** 0.9 : SIDE + (SIDE - NEAR) * facing);
    const run = 2 * t - 1;
    const offstage = 0.55 * Math.max(0, 1 - t / 0.12) + 0.7 * Math.max(0, (t - 0.86) / 0.14);
    const climb = Math.sign(run) * Math.abs(run) ** 1.35;
    control.push(
      new Vector3(
        (0.82 + offstage) * Math.sin(phase) * depth * tanX,
        rise * climb * depth * tanY,
        -depth,
      ),
    );
  }

  const curve = new CatmullRomCurve3(control, false, "centripetal");
  curve.arcLengthDivisions = SAMPLES;
  const lengths = curve.getLengths(SAMPLES);
  const length = lengths[SAMPLES] ?? 1;

  const points: Vector3[] = [];
  const tangents: Vector3[] = [];
  for (let i = 0; i <= SAMPLES; i++) {
    points.push(curve.getPointAt(i / SAMPLES));
    tangents.push(curve.getTangentAt(i / SAMPLES));
  }

  const lengthAt = (phase: number) =>
    lengths[Math.round(((phase - PHASE_IN) / (PHASE_OUT - PHASE_IN)) * SAMPLES)] ?? 0;

  return {
    length,
    openAt: lengthAt(OPEN_PHASE),
    peelAt: lengthAt(PEEL_PHASE),
    sample(distance, point, tangent) {
      const f = Math.min(1, Math.max(0, distance / length)) * SAMPLES;
      const i = Math.min(SAMPLES - 1, Math.floor(f));
      const k = f - i;
      point.lerpVectors(points[i]!, points[i + 1]!, k);
      tangent.lerpVectors(tangents[i]!, tangents[i + 1]!, k).normalize();
    },
  };
}
