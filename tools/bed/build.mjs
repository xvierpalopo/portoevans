/**
 * Writes the music under the site: node tools/bed/build.mjs
 *
 * Slow chords in D major, composed and synthesised in this file, so there is no sample and no licence behind it. The
 * chords go round in a circle, which is why the loop has no seam. After them come two notes of a felt mallet with their
 * room. sound.ts plays those live, a new phrase every time, so nobody hears the same minute twice.
 *
 * Phone speakers lose nearly everything under 300 Hz and push 2 to 5 kHz. So the low notes carry overtones that a phone
 * can still play, and everything thins out well before 2 kHz.
 */
import { spawnSync } from "node:child_process";
import { rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const RATE = 32000;
const BAR = 7.2;
const OUT = "public/assets/audio/bed.m4a";

/** First bar, how many bars it stays, bass note, then the notes above it. Steps from D3. Uneven on purpose. */
const chords = [
  [0, 2, -12, [2, 7, 12, 16, 21]],
  [2, 1, -3, [2, 7, 12, 14, 19]],
  [3, 1, -7, [2, 9, 12, 16, 19]],
  [4, 2, -8, [4, 7, 12, 14, 21]],
  [6, 1, -7, [4, 9, 12, 14, 19]],
  [7, 1, -5, [2, 7, 12, 14, 16]],
];
const BARS = 8;
const N = Math.round(BARS * BAR * RATE);
const TAIL = Math.round(3.6 * RATE);
const hz = (step) => 146.832 * 2 ** (step / 12);
let seed = 5;
const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const smooth = (t) => t * t * (3 - 2 * t);
const clamp = (t) => Math.min(1, Math.max(0, t));
const pair = (n) => [new Float64Array(n), new Float64Array(n)];

/** Adds a sound to a pair of channels, wrapping past the end back to the start. */
function add([left, right], at, length, pan, wave) {
  const n = left.length;
  const from = Math.round(at * RATE);
  const l = Math.cos(((pan + 1) * Math.PI) / 4);
  const r = Math.sin(((pan + 1) * Math.PI) / 4);
  for (let i = 0; i < length * RATE; i++) {
    const v = wave(i / RATE);
    const k = (((from + i) % n) + n) % n;
    left[k] += v * l;
    right[k] += v * r;
  }
}

/**
 * One held note: overtones that breathe on their own. One player in the middle and two quiet ones beside it, a hair out
 * of tune. Two equal players would cancel each other once a second on a phone, where left and right become one.
 */
function hold(to, step, at, length, pan, loud, slope, top) {
  for (const [side, share] of [[0, 1], [-1, 0.2], [1, 0.2]]) {
    const w = 2 * Math.PI * hz(step) * 2 ** ((side * (2.2 + random() * 2.6)) / 1200);
    const parts = [];
    for (let h = 1; h <= 10 && hz(step) * h < 4200; h++) {
      const f = hz(step) * h;
      // Rolls off like a soft low-pass, so a high note has fewer overtones than a low one.
      const level = (share * h ** -slope) / Math.sqrt(1 + (f / top) ** 4);
      parts.push([w * h, level, random() * 6.283, 0.11 + random() * 0.32, random() * 6.283]);
    }
    add(to, at, length, Math.max(-1, Math.min(1, pan + side * 0.7)), (t) => {
      const env = smooth(clamp(t / 3.2)) * smooth(clamp((length - t) / 4.2));
      let v = 0;
      for (let i = 0; i < parts.length; i++) {
        const [f, level, phase, pace, lean] = parts[i];
        v += level * (1 + (i ? 0.45 : 0.15) * Math.sin(pace * t + lean)) * Math.sin(f * t + phase);
      }
      return env * v * loud;
    });
  }
}

/** A felt mallet: no click, and the overtones go first. */
const mallet = (step) => (t) => {
  const w = 2 * Math.PI * hz(step);
  return smooth(clamp(t / 0.016)) * smooth(clamp((3 - t) / 0.6)) * (Math.exp(-t * 1.9) * Math.sin(w * t) + 0.3 * Math.exp(-t * 3.6) * Math.sin(2 * w * t + 0.4) + 0.12 * Math.exp(-t * 7) * Math.sin(3 * w * t + 1) + 0.03 * Math.exp(-t * 14) * Math.sin(4.02 * w * t));
};

/** A room: eight delays that feed each other. A circle runs twice, so its tail is already there at the start. */
function room(send, circle) {
  const n = send[0].length;
  const delays = [1123, 1327, 1559, 1801, 2063, 2281, 2543, 2803];
  const lines = delays.map((d) => new Float64Array(d));
  const damp = new Float64Array(8);
  const heads = new Int32Array(8);
  const wet = pair(n);
  const low = [0, 0];
  for (let i = circle ? 0 : n; i < n * 2; i++) {
    const k = i % n;
    const read = lines.map((line, j) => line[heads[j]]);
    const sum = read.reduce((a, b) => a + b, 0) / 4;
    const out = [0, 0];
    for (let j = 0; j < 8; j++) {
      damp[j] += ((read[j] - sum) * 0.88 ** (delays[j] / 1500) - damp[j]) * 0.46;
      lines[j][heads[j]] = damp[j] + send[j % 2][k] * 0.5;
      heads[j] = (heads[j] + 1) % delays[j];
      out[j % 2] += read[j];
    }
    // Nothing muddy in the room below 250 Hz.
    for (const side of [0, 1]) {
      low[side] += (out[side] - low[side]) * 0.048;
      if (i >= n) wet[side][k] = out[side] - low[side];
    }
  }
  return wet;
}

const pad = pair(N);
chords.forEach(([bar, bars, bass, notes], c) => {
  const at = bar * BAR - 1.4;
  const length = bars * BAR + 4.2;
  // The middle of the piece opens up a little, the ends are darker.
  const top = 620 + 1100 * (0.5 - 0.5 * Math.cos((2 * Math.PI * (bar + bars / 2)) / BARS));
  hold(pad, bass, at, length, 0, 0.027, 1.05, 700);
  notes.forEach((step, i) => {
    // Each note arrives in its own time.
    const late = i * 0.35 + random() * 0.5;
    hold(pad, step, at + late, length - late, ((i % 2 ? 1 : -1) * (i + 1)) / 9, [0.014, 0.022, 0.032, 0.036, 0.034][i], 1.1, top);
  });
});
const wet = room(pad, true);
const bed = pad.map((side, s) => side.map((v, i) => v + wet[s][i] * 0.6));

/** The two notes, at E4 and C sharp 5. sound.ts bends them to where it needs them. */
const notes = [14, 23].map((step) => {
  const one = pair(TAIL);
  add(one, 0, 3, 0, mallet(step));
  const hall = room(one, false);
  const peak = Math.max(...one[0].map(Math.abs));
  return one.map((side, s) => side.map((v, i) => ((v * 0.9 + hall[s][i] * 0.55) / peak) * smooth(clamp((TAIL - i) / (0.8 * RATE)))));
});

const level = (sides) => Math.sqrt(sides.reduce((sum, side) => sum + side.reduce((a, v) => a + v * v, 0), 0) / (2 * sides[0].length));
const gain = 10 ** (-28 / 20) / level(bed);
const EDGE = RATE / 4;
const GAP = RATE / 10;
const total = N + EDGE * 2 + notes.length * (TAIL + GAP);
const mix = pair(total);
for (const s of [0, 1]) {
  for (let i = 0; i < N + EDGE * 2; i++) mix[s][i] = bed[s][(i - EDGE + N) % N] * gain;
  notes.forEach((note, n) => note[s].forEach((v, i) => (mix[s][N + EDGE * 2 + GAP + n * (TAIL + GAP) + i] = v * 0.16)));
}
let peak = 0;
for (const side of mix) for (const v of side) peak = Math.max(peak, Math.abs(v));
console.log(`${(total / RATE).toFixed(1)} s, peak ${(20 * Math.log10(peak)).toFixed(1)} dBFS, notes at ${notes.map((_, n) => ((N + EDGE * 2 + GAP + n * (TAIL + GAP)) / RATE).toFixed(2)).join(" and ")} s`);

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
for (let i = 0; i < total; i++) for (const s of [0, 1]) wav.writeFloatLE(mix[s][i], 44 + i * 8 + s * 4);
const raw = join(tmpdir(), `bed-${process.pid}.wav`);
writeFileSync(raw, wav);
const done = spawnSync("ffmpeg", ["-v", "error", "-y", "-i", raw, "-c:a", "aac_at", "-b:a", "56k", "-map_metadata", "-1", "-movflags", "+faststart", OUT], { stdio: "inherit" });
rmSync(raw);
process.exit(done.status ?? 1);
