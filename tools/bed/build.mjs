/**
 * Writes the music under the site: node tools/bed/build.mjs
 *
 * Eight slow chords in D major with a thumb piano over them, composed and synthesised in this file, so there is no
 * sample and no licence behind it. Everything is written into a circle, which is why the loop has no seam. The file
 * carries a little of the other end on both sides, because encoders add some silence at the start.
 */
import { spawnSync } from "node:child_process";
import { rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const RATE = 32000;
const BAR = 7.2;
const SLOT = BAR / 16;
const OUT = "public/assets/audio/bed.m4a";

/** Steps above D3. */
const chords = [
  [0, 7, 14, 16, 19],
  [-3, 4, 12, 14, 19],
  [-7, 9, 12, 16, 19],
  [-5, 2, 9, 14, 16],
  [4, 7, 14, 19, 21],
  [-3, 7, 12, 16, 21],
  [-7, 5, 12, 14, 19],
  [-5, 2, 9, 14, 21],
];
/** Slot in the bar and step above D3, bar by bar. */
const tune = [
  [[0, 24], [3, 21], [6, 19], [10, 16]],
  [[2, 19], [5, 21], [8, 26]],
  [[0, 24], [4, 19], [6, 21], [12, 16]],
  [[2, 19], [5, 14], [10, 16]],
  [[0, 28], [3, 26], [6, 24], [9, 19]],
  [[2, 21], [6, 24], [11, 26]],
  [[0, 31], [4, 28], [7, 24], [12, 21]],
  [[3, 26], [8, 19], [13, 21]],
];

const N = Math.round(chords.length * BAR * RATE);
const dry = [new Float64Array(N), new Float64Array(N)];
const send = [new Float64Array(N), new Float64Array(N)];
const hz = (step) => 146.832 * 2 ** (step / 12);
let seed = 5;
const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const smooth = (t) => t * t * (3 - 2 * t);

/** Adds a voice, wrapping past the end back to the start. */
function voice(at, length, pan, wet, wave) {
  const from = Math.round(at * RATE);
  const gain = [Math.cos(((pan + 1) * Math.PI) / 4), Math.sin(((pan + 1) * Math.PI) / 4)];
  for (let i = 0; i < length * RATE; i++) {
    const v = wave(i / RATE);
    const k = (((from + i) % N) + N) % N;
    for (const side of [0, 1]) {
      dry[side][k] += v * gain[side];
      send[side][k] += v * gain[side] * wet;
    }
  }
}

chords.forEach((chord, bar) => {
  chord.forEach((step, i) => {
    const f = hz(step);
    const w = 2 * Math.PI * f;
    const rise = 3;
    const length = BAR + 4;
    const bright = 0.5 + 0.35 * Math.sin((bar / chords.length) * 2 * Math.PI + i);
    const lean = random() * 6;
    voice(bar * BAR - 1, length, ((i % 2 ? 1 : -1) * i) / 6, 0.5, (t) => {
      const env = smooth(Math.min(1, t / rise)) * smooth(Math.min(1, (length - t) / 4));
      // A few pure tones that breathe on their own, so the chord is never quite still.
      const breath = (n) => 1 + 0.25 * Math.sin(t * (0.5 + n * 0.23) + lean + n);
      const tone = Math.sin(w * t) + bright * 0.42 * breath(1) * Math.sin(2.002 * w * t) + bright * 0.16 * breath(2) * Math.sin(3.001 * w * t) + 0.05 * breath(3) * Math.sin(4.003 * w * t);
      return env * tone * (i ? 0.034 : 0.044);
    });
  });
});
tune.forEach((notes, bar) =>
  notes.forEach(([slot, step]) => {
    const w = 2 * Math.PI * hz(step);
    const loud = 0.05 + random() * 0.022;
    voice(bar * BAR + slot * SLOT + random() * 0.025, 3, (random() - 0.5) * 0.8, 0.9, (t) => {
      const hit = Math.min(1, t / 0.005) * Math.min(1, (3 - t) / 0.2);
      return hit * loud * (Math.exp(-t * 2.1) * Math.sin(w * t) + 0.18 * Math.exp(-t * 5) * Math.sin(2.01 * w * t) + 0.09 * Math.exp(-t * 26) * Math.sin(5.4 * w * t));
    });
  }),
);

/** A room: eight delays that feed each other. It runs around the circle twice, so its tail is already there at the start. */
const delays = [1123, 1327, 1559, 1801, 2063, 2281, 2543, 2803];
const lines = delays.map((d) => new Float64Array(d));
const damp = new Float64Array(8);
const heads = new Int32Array(8);
const wet = [new Float64Array(N), new Float64Array(N)];
const low = [0, 0];
for (let i = 0; i < N * 2; i++) {
  const k = i % N;
  const read = lines.map((line, n) => line[heads[n]]);
  const sum = read.reduce((a, b) => a + b, 0) / 4;
  let l = 0;
  let r = 0;
  for (let n = 0; n < 8; n++) {
    damp[n] += ((read[n] - sum) * 0.86 ** (delays[n] / 1500) - damp[n]) * 0.42;
    lines[n][heads[n]] = damp[n] + send[n % 2][k] * 0.5;
    heads[n] = (heads[n] + 1) % delays[n];
    if (n % 2) r += read[n];
    else l += read[n];
  }
  // Nothing muddy in the room below 150 Hz.
  low[0] += (l - low[0]) * 0.029;
  low[1] += (r - low[1]) * 0.029;
  if (i >= N) {
    wet[0][k] = l - low[0];
    wet[1][k] = r - low[1];
  }
}

const mix = [0, 1].map((side) => dry[side].map((v, i) => v + wet[side][i] * 0.55));
let peak = 0;
let power = 0;
for (const side of mix) for (const v of side) (peak = Math.max(peak, Math.abs(v))), (power += v * v);
const gain = 10 ** (-29.5 / 20) / Math.sqrt(power / (2 * N));
console.log(`${(N / RATE).toFixed(1)} s, peak ${(20 * Math.log10(peak * gain)).toFixed(1)} dBFS`);

const EDGE = RATE / 4;
const total = N + EDGE * 2;
const wav = Buffer.alloc(44 + total * 8);
wav.write("RIFF", 0);
wav.writeUInt32LE(36 + total * 8, 4);
wav.write("WAVEfmt ", 8);
wav.writeUInt32LE(16, 16);
wav.writeUInt16LE(3, 20);
wav.writeUInt16LE(2, 22);
wav.writeUInt32LE(RATE, 24);
wav.writeUInt32LE(RATE * 8, 28);
wav.writeUInt16LE(8, 32);
wav.writeUInt16LE(32, 34);
wav.write("data", 36);
wav.writeUInt32LE(total * 8, 40);
for (let i = 0; i < total; i++) for (const side of [0, 1]) wav.writeFloatLE(mix[side][(i - EDGE + N) % N] * gain, 44 + i * 8 + side * 4);
const raw = join(tmpdir(), "bed.wav");
writeFileSync(raw, wav);
const done = spawnSync("ffmpeg", ["-v", "error", "-y", "-i", raw, "-c:a", "aac_at", "-b:a", "64k", "-map_metadata", "-1", "-movflags", "+faststart", OUT], { stdio: "inherit" });
rmSync(raw);
process.exit(done.status ?? 1);
