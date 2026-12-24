/**
 * Writes the camera path at the end of src/components/dive.css: node tools/dive/camera.mjs
 *
 * HOLD has to match --hold in that file. The zoom grows by the same factor per step, as a lens does, and starts and
 * lands softly.
 */
import { readFileSync, writeFileSync } from "node:fs";

const HOLD = 72; // svh
const STEPS = 12;
const FILE = "src/components/dive.css";
/** Where along the timeline the section starts to hold still. */
const START = 100 / (100 + HOLD);
const soft = (q) => q * q * q * (q * (6 * q - 15) + 10);
const n = (x) => String(Number(x.toFixed(3)) || 0);

/** name, size at rest, where it comes in, and how it stands while `k` goes from 1 to 0. */
const cameras = [
  ["dive-laptop", 0.55, "perspective(1900px) translate3d(0, -4svh, 0) rotateX(-27deg) scale(0.5)", (k, s) => `perspective(1900px) translate3d(0, ${n(-6 * k)}svh, 0) rotateX(${n(-15 * k)}deg) scale(${n(s)})`],
  ["dive-slab", 0.56, "perspective(1700px) translate3d(0, 2svh, 0) rotateY(calc(var(--d) * -52deg)) rotateX(16deg) rotateZ(calc(var(--d) * 9deg)) scale(0.46)", (k, s) => `perspective(1700px) translate3d(0, ${n(3 * k)}svh, 0) rotateY(calc(var(--d) * ${n(-19 * k)}deg)) rotateX(${n(5 * k)}deg) rotateZ(calc(var(--d) * ${n(2 * k)}deg)) scale(${n(s)})`],
  ["dive-cinema", 0.6, "perspective(1700px) translate3d(0, -4svh, 0) rotateX(12deg) scale(0.52)", (k, s) => `perspective(1700px) translate3d(0, ${n(-7 * k)}svh, 0) rotateX(${n(4 * k)}deg) scale(${n(s)})`],
  ["dive-phone", 0.62, "perspective(1100px) translate3d(0, 0svh, 0) rotateY(calc(var(--d) * -58deg)) rotateX(18deg) rotateZ(calc(var(--d) * 13deg)) scale(0.52)", (k, s) => `perspective(1100px) translate3d(0, ${n(3.5 * k)}svh, 0) rotateY(calc(var(--d) * ${n(-17 * k)}deg)) rotateX(${n(7 * k)}deg) rotateZ(calc(var(--d) * ${n(3.5 * k)}deg)) scale(${n(s)})`],
];

const stop = (at, transform) => `  ${at}% {\n    transform: ${transform};\n  }`;
const css = cameras.map(([name, rest, from, stand]) => {
  const stops = Array.from({ length: STEPS + 1 }, (_, i) => {
    const q = i / STEPS;
    const k = 1 - soft(q);
    return stop(((START + (1 - START) * q) * 100).toFixed(2), stand(k, rest ** k));
  });
  return `@keyframes ${name} {\n${[stop(0, from), ...stops].join("\n")}\n}`;
});

const MARK = "/* The camera. Written by tools/dive/camera.mjs. */\n";
const file = readFileSync(FILE, "utf8");
writeFileSync(FILE, file.slice(0, file.indexOf("/* The camera.")) + MARK + css.join("\n") + "\n");
