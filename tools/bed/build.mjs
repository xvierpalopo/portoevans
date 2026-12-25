/**
 * Makes every sound on the site: node tools/bed/build.mjs, or with `effects` behind it for the small ones only.
 *
 * It writes bed.m4a and effects.m4a, and sound.json, where src/lib/sound.ts reads what is where. Nothing is recorded or
 * bought: the music is in music.mjs and the effects are in effects.mjs. Check the result with tools/bed/check.mjs.
 */
import { createHash } from "node:crypto";
import { readFileSync, writeFileSync } from "node:fs";
import { RATE, db, encode, loudest, peak, seconds } from "./dsp.mjs";
import { effects } from "./effects.mjs";

const OUT = "public/assets/audio";
const sheet = (() => {
  try {
    return JSON.parse(readFileSync(`${OUT}/sound.json`, "utf8"));
  } catch {
    return {};
  }
})();
/** Files are cached for an hour. A new sound gets a new address, so old sounds never meet new times. */
const address = (file) => `/assets/audio/${file}?v=${createHash("sha1").update(readFileSync(`${OUT}/${file}`)).digest("hex").slice(0, 8)}`;

if (process.argv[2] !== "effects") {
  const { music, LENGTH } = await import("./music.mjs");
  const round = music();
  const gain = db(-20 - loudest(round, LENGTH));
  // The end again before the start, and the start again after the end. Wherever a browser puts the loop, it fits.
  const EDGE = 0.5;
  const n = seconds(LENGTH);
  const sides = round.map((side) => Float64Array.from({ length: n + seconds(EDGE * 2) }, (_, i) => side[(i - seconds(EDGE) + n) % n] * gain));
  encode(`${OUT}/bed.m4a`, sides, "80k");
  sheet.bed = { src: address("bed.m4a"), from: EDGE - 0.15, length: LENGTH };
  console.log(`bed ${LENGTH} s, peak ${(20 * Math.log10(peak(sides))).toFixed(1)} dB`);
}

const made = effects();
encode(`${OUT}/effects.m4a`, made.sides, "80k");
sheet.effects = { src: address("effects.m4a"), ...made.sheet };
writeFileSync(`${OUT}/sound.json`, `${JSON.stringify(sheet)}\n`);
console.log(`effects ${(made.sides[0].length / RATE).toFixed(1)} s`);
