/** The few signal tools the music and the effects share. Stereo is always `[left, right]`, 48 kHz, 64-bit. */
import { spawnSync } from "node:child_process";
import { rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

/** What iPhones play natively, so nothing is resampled on the way out. */
export const RATE = 48000;
export const TAU = 2 * Math.PI;
export const hz = (midi) => 440 * 2 ** ((midi - 69) / 12);
export const db = (value) => 10 ** (value / 20);
export const clamp = (t, low = 0, high = 1) => Math.min(high, Math.max(low, t));
export const smooth = (t) => t * t * (3 - 2 * t);
export const mix = (a, b, t) => a + (b - a) * t;
export const silence = (n) => [new Float64Array(n), new Float64Array(n)];
export const seconds = (t) => Math.round(t * RATE);

/** The same numbers on every run, so a rebuild gives the same file. */
export function dice(seed) {
  const next = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  next();
  return { next, range: (a, b) => a + (b - a) * next(), bell: () => (next() + next() + next() + next() - 2) / 1.2 };
}

/** Adds a sound into another. With `around` it runs past the end and comes back in at the start. */
export function add(to, from, at, gain = 1, pan = 0, around = false) {
  const n = to[0].length;
  const start = Math.round(at);
  const sides = from.length === 2 && from[0].length ? from : [from, from];
  // Equal power, and 1 on both sides in the middle.
  const angle = ((pan + 1) * Math.PI) / 4;
  [Math.cos(angle) * Math.SQRT2, Math.sin(angle) * Math.SQRT2].forEach((side, s) => {
    const out = to[s];
    const source = sides[s];
    for (let i = 0; i < source.length; i++) {
      const k = around ? (((start + i) % n) + n) % n : start + i;
      if (k >= 0 && k < n) out[k] += source[i] * gain * side;
    }
  });
}

/** One decaying partial, added in place. */
export function ring(out, { f, tau, amp, phase = 0, at = 0 }) {
  if (f > RATE * 0.45) return;
  const from = Math.round(at);
  const fall = Math.exp(-1 / (tau * RATE));
  const c = Math.cos((TAU * f) / RATE) * fall;
  const s = Math.sin((TAU * f) / RATE) * fall;
  let re = amp * Math.cos(phase);
  let im = amp * Math.sin(phase);
  const end = Math.min(out.length, from + seconds(tau * 9));
  for (let i = from; i < end; i++) {
    out[i] += im;
    [re, im] = [re * c - im * s, re * s + im * c];
  }
}

/** A biquad from the usual cookbook. `around` runs it twice, so a loop comes back to where it began. */
export function filter(data, type, f, { q = 0.707, gain = 0, around = false } = {}) {
  const w = (TAU * f) / RATE;
  const cos = Math.cos(w);
  const alpha = Math.sin(w) / (2 * q);
  const A = 10 ** (gain / 40);
  const root = 2 * Math.sqrt(A) * alpha;
  const [b0, b1, b2, a0, a1, a2] = {
    low: [(1 - cos) / 2, 1 - cos, (1 - cos) / 2, 1 + alpha, -2 * cos, 1 - alpha],
    high: [(1 + cos) / 2, -1 - cos, (1 + cos) / 2, 1 + alpha, -2 * cos, 1 - alpha],
    band: [alpha, 0, -alpha, 1 + alpha, -2 * cos, 1 - alpha],
    bell: [1 + alpha * A, -2 * cos, 1 - alpha * A, 1 + alpha / A, -2 * cos, 1 - alpha / A],
    top: [A * (A + 1 + (A - 1) * cos + root), -2 * A * (A - 1 + (A + 1) * cos), A * (A + 1 + (A - 1) * cos - root), A + 1 - (A - 1) * cos + root, 2 * (A - 1 - (A + 1) * cos), A + 1 - (A - 1) * cos - root],
  }[type];
  let x1 = 0, x2 = 0, y1 = 0, y2 = 0;
  for (let pass = around ? 0 : 1; pass < 2; pass++) {
    for (let i = 0; i < data.length; i++) {
      const x = data[i];
      const y = (b0 * x + b1 * x1 + b2 * x2 - a1 * y1 - a2 * y2) / a0;
      x2 = x1;
      x1 = x;
      y2 = y1;
      y1 = y;
      // The first time round only settles the filter.
      if (pass) data[i] = y;
    }
  }
  return data;
}

/** A band of noise whose pitch and level move. `shape` gives [frequency, level] for 0 to 1. */
export function wind(length, shape, random, q = 1.1) {
  const n = seconds(length);
  const out = new Float64Array(n);
  let low = 0, band = 0;
  for (let i = 0; i < n; i++) {
    const [f, level] = shape(i / n);
    const g = Math.tan((Math.PI * f) / RATE);
    const k = 1 / q;
    // Two integrators that stay calm while the pitch moves, unlike a biquad.
    const v1 = (band + g * (random() * 2 - 1 - low)) / (1 + g * (g + k));
    const v2 = low + g * v1;
    band = 2 * v1 - band;
    low = 2 * v2 - low;
    out[i] = v1 * level;
  }
  return out;
}

function fft(re, im, back) {
  const n = re.length;
  for (let i = 1, j = 0; i < n; i++) {
    let bit = n >> 1;
    for (; j & bit; bit >>= 1) j ^= bit;
    j ^= bit;
    if (i < j) {
      [re[i], re[j]] = [re[j], re[i]];
      [im[i], im[j]] = [im[j], im[i]];
    }
  }
  for (let size = 2; size <= n; size <<= 1) {
    const half = size >> 1;
    const angle = ((back ? 1 : -1) * TAU) / size;
    const cos = Float64Array.from({ length: half }, (_, k) => Math.cos(angle * k));
    const sin = Float64Array.from({ length: half }, (_, k) => Math.sin(angle * k));
    for (let i = 0; i < n; i += size) {
      for (let k = 0; k < half; k++) {
        const a = i + k;
        const b = a + half;
        const r = re[b] * cos[k] - im[b] * sin[k];
        const m = re[b] * sin[k] + im[b] * cos[k];
        re[b] = re[a] - r;
        im[b] = im[a] - m;
        re[a] += r;
        im[a] += m;
      }
    }
  }
}

/** Puts a sound in a room. With `around` the room of the end is already there at the start. */
export function convolve(signal, room, around = false) {
  const size = 2 ** Math.ceil(Math.log2(Math.max(4096, room.length * 2)));
  const step = size - room.length + 1;
  const n = around ? signal.length : signal.length + room.length - 1;
  const out = new Float64Array(n);
  const hr = new Float64Array(size);
  const hi = new Float64Array(size);
  hr.set(room);
  fft(hr, hi);
  for (let from = 0; from < signal.length; from += step) {
    const re = new Float64Array(size);
    const im = new Float64Array(size);
    re.set(signal.subarray(from, Math.min(signal.length, from + step)));
    fft(re, im);
    for (let i = 0; i < size; i++) [re[i], im[i]] = [re[i] * hr[i] - im[i] * hi[i], re[i] * hi[i] + im[i] * hr[i]];
    fft(re, im, true);
    for (let i = 0; i < size; i++) {
      const k = from + i;
      if (around) out[k % n] += re[i] / size;
      else if (k < n) out[k] += re[i] / size;
    }
  }
  return out;
}

/**
 * A small wooden studio, as an impulse response: a dozen first reflections, then noise that loses its top first. The
 * music and the effects stand in the same one, which is what makes them belong together.
 */
export function studio({ length, tail, bright, seed = 11, spread = 0.75 }) {
  const { next, range } = dice(seed);
  const n = seconds(length);
  const raw = [0, 1].map(() => {
    const side = new Float64Array(n);
    for (const [f, life] of [[260, 1], [620, 0.92], [1500, 0.7], [3400, 0.42 * bright], [7000, 0.22 * bright]]) {
      const noise = filter(Float64Array.from({ length: n }, () => next() * 2 - 1), "band", f, { q: 0.8 });
      const tau = (tail * life) / 6.9;
      for (let i = 0; i < n; i++) {
        const t = i / RATE;
        side[i] += noise[i] * smooth(clamp((t - 0.006) / 0.022)) * Math.exp(-t / tau) * smooth(clamp((length - t) / (length * 0.2)));
      }
    }
    return side;
  });
  for (let k = 0; k < 12; k++) {
    const at = seconds(0.004 + 0.034 * (k / 12) ** 1.3 + range(0, 0.002));
    const gain = 2.4 * 0.82 ** k * (next() < 0.35 ? -1 : 1);
    // Each wall sends it back a little darker, and to one side.
    const side = k % 2;
    for (let i = 0; i < 14; i++) {
      raw[side][at + i] += gain * Math.exp(-i / 3.2) * 0.3;
      raw[1 - side][at + i + 9] += gain * Math.exp(-i / 3.2) * 0.12;
    }
  }
  const mid = raw[0].map((v, i) => (v + raw[1][i]) / 2);
  const out = raw.map((side) => filter(side.map((v, i) => mix(mid[i], v, spread)), "high", 170));
  const power = Math.sqrt((sum(out[0]) + sum(out[1])) / 2);
  return out.map((side) => side.map((v) => v / power));
}
const sum = (data) => data.reduce((a, v) => a + v * v, 0);

/** Loudness the way broadcasters weigh it: less bass, more of what the ear is keen on. */
export const weigh = (sides) => sides.map((side) => filter(filter(Float64Array.from(side), "top", 1500, { gain: 4 }), "high", 38, { q: 0.5 }));

/** The loudest stretch of `window` seconds, in dB. */
export function loudest(sides, window) {
  const [l, r] = weigh(sides);
  const n = Math.min(l.length, seconds(window));
  let now = 0, most = 0;
  for (let i = 0; i < l.length; i++) {
    now += l[i] ** 2 + r[i] ** 2;
    if (i >= n) now -= l[i - n] ** 2 + r[i - n] ** 2;
    most = Math.max(most, now);
  }
  return 10 * Math.log10(most / n / 1) - 0.691;
}

export const peak = (sides) => sides.reduce((most, side) => side.reduce((a, v) => Math.max(a, Math.abs(v)), most), 0);

export function wav(path, sides) {
  const n = sides[0].length;
  const file = Buffer.alloc(44 + n * 8);
  file.write("RIFF", 0);
  file.writeUInt32LE(36 + n * 8, 4);
  file.write("WAVEfmt ", 8);
  file.writeUInt32LE(16, 16);
  file.writeUInt16LE(3, 20);
  file.writeUInt16LE(2, 22);
  file.writeUInt32LE(RATE, 24);
  file.writeUInt32LE(RATE * 8, 28);
  file.writeUInt16LE(8, 32);
  file.writeUInt16LE(32, 34);
  file.write("data", 36);
  file.writeUInt32LE(n * 8, 40);
  for (let i = 0; i < n; i++) for (const s of [0, 1]) file.writeFloatLE(sides[s][i], 44 + i * 8 + s * 4);
  writeFileSync(path, file);
}

/** Writes an m4a with Apple’s encoder, which is the best one there is for small files. Needs a Mac. */
export function encode(path, sides, bitrate) {
  const raw = join(tmpdir(), `sound-${process.pid}.wav`);
  wav(raw, sides);
  const done = spawnSync("ffmpeg", ["-v", "error", "-y", "-i", raw, "-af", "aresample=osf=s16:dither_method=triangular", "-c:a", "aac_at", "-aac_at_mode", "cbr", "-b:a", bitrate, "-map_metadata", "-1", "-movflags", "+faststart", path], { stdio: "inherit" });
  rmSync(raw);
  if (done.status) throw new Error(`ffmpeg could not write ${path}`);
}
