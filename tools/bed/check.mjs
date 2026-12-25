/**
 * Measures what build.mjs wrote: node tools/bed/check.mjs. Loudness and peak, the same through a phone speaker, the seam
 * of the loop, and whether every effect starts where sound.json says. Exits with 1 when something is off.
 */
import { spawnSync } from "node:child_process";
import { readFileSync, statSync } from "node:fs";
import { RATE, seconds } from "./dsp.mjs";

const OUT = "public/assets/audio";
const { bed, effects } = JSON.parse(readFileSync(`${OUT}/sound.json`, "utf8"));
const PHONE = "pan=mono|c0=.5*c0+.5*c1,highpass=f=200,highpass=f=200,lowpass=f=8000,";
let bad = 0;
const say = (name, value, good) => {
  if (!good) bad++;
  console.log(`${good ? "ok " : "BAD"} ${name.padEnd(30)} ${value}`);
};
const run = (args) => spawnSync("ffmpeg", ["-hide_banner", ...args], { maxBuffer: 2 ** 28 });
function read(file) {
  const raw = run(["-v", "error", "-i", `${OUT}/${file}`, "-f", "f32le", "-ac", "2", "-ar", String(RATE), "-"]).stdout;
  const both = new Float32Array(raw.buffer, raw.byteOffset, raw.length >> 2);
  return [0, 1].map((s) => Float64Array.from({ length: both.length / 2 }, (_, i) => both[i * 2 + s]));
}
function loudness(file, before = "") {
  const text = run(["-nostats", "-i", `${OUT}/${file}`, "-af", `${before}ebur128=peak=true:framelog=quiet`, "-f", "null", "-"]).stderr.toString();
  const pick = (what) => Number(text.slice(text.lastIndexOf("Summary")).match(new RegExp(`${what}:\\s+(-?[\\d.]+)`))[1]);
  return { whole: pick("I"), range: pick("LRA"), peak: pick("Peak") };
}

const size = (file) => statSync(`${OUT}/${file}`).size;
say("bed size", `${(size("bed.m4a") / 1000).toFixed(0)} kB`, size("bed.m4a") < 1e6);
const full = loudness("bed.m4a");
say("bed loudness", `${full.whole} LUFS, range ${full.range} LU`, Math.abs(full.whole + 20) < 0.7);
say("bed true peak", `${full.peak} dBTP`, full.peak < -1.5);
const [mono, phone] = [loudness("bed.m4a", "pan=mono|c0=.5*c0+.5*c1,"), loudness("bed.m4a", PHONE)];
say("lost on a phone speaker", `${(mono.whole - phone.whole).toFixed(1)} LU`, mono.whole - phone.whole < 4);

// The loop jumps from `from + length` back to `from`, so both places have to hold the same music. sound.ts then blends
// the last 60 ms into what comes before the start, which is done here as well.
const music = read("bed.m4a");
const [a, b] = [seconds(bed.from), seconds(bed.from + bed.length)];
let [apart, power, step, usual] = [0, 0, 0, 0];
for (const side of music) {
  for (let i = -seconds(0.1); i < seconds(0.1); i++) {
    apart += (side[a + i] - side[b + i]) ** 2;
    power += side[a + i] ** 2;
    usual = Math.max(usual, Math.abs(side[a + i + 1] - side[a + i]));
  }
  const n = seconds(0.06);
  for (let i = 0; i < n; i++) side[b - n + i] += ((side[a - n + i] - side[b - n + i]) * (i + 1)) / n;
  step = Math.max(step, Math.abs(side[a] - side[b - 1]));
}
say("seam: both ends differ by", `${(10 * Math.log10(apart / power)).toFixed(1)} dB`, apart / power < 0.02);
say("seam: step in the join", `${step.toFixed(5)}, the music around it steps up to ${usual.toFixed(5)}`, step <= usual);
let [lr, ll, rr] = [0, 0, 0];
music[0].forEach((v, i) => ((lr += v * music[1][i]), (ll += v * v), (rr += music[1][i] ** 2)));
const together = lr / Math.sqrt(ll * rr);
say("stereo, 1 is mono", together.toFixed(2), together > 0.3 && together < 0.95);

say("effects size", `${(size("effects.m4a") / 1000).toFixed(0)} kB`, size("effects.m4a") < 250e3);
const sprite = read("effects.m4a");
const loud = (from, to) => sprite.reduce((most, side) => side.subarray(seconds(from), seconds(to)).reduce((m, v) => Math.max(m, Math.abs(v)), most), 0);
const mark = sprite[0].findIndex((v) => Math.abs(v) > 0.2) / RATE;
say("effects: click is at", `${mark.toFixed(4)} s`, Math.abs(mark - effects.mark) < 0.002);
let [early, bleed] = [0, 0];
for (const [name, takes] of Object.entries(effects.names)) {
  const peaks = takes.map(([at, length]) => loud(at, at + length));
  takes.forEach(([at, length], i) => {
    early = Math.max(early, loud(at - 0.02, at - 0.002) / peaks[i]);
    bleed = Math.max(bleed, loud(at + length + 0.005, at + length + 0.05) / peaks[i]);
  });
  const most = 20 * Math.log10(Math.max(...peaks));
  say(`  ${name}`, `${most.toFixed(1)} dBFS, ${takes.length} × ${takes[0][1]} s`, most < -3 && most > -40);
}
say("effects: before they start", `${(20 * Math.log10(early)).toFixed(0)} dB`, early < 0.03);
say("effects: after they end", `${(20 * Math.log10(bleed)).toFixed(0)} dB`, bleed < 0.03);
process.exit(bad ? 1 : 0);
