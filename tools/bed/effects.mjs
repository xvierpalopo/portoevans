/**
 * The small sounds. All of them are made of the same few things: wood, felt, glass and the switch of a studio lamp, in
 * the same room as the music. Think of a camera that was made well. Notes are only ever D, E and A, which sit in every
 * chord of the music.
 */
import { RATE, add, clamp, convolve, db, dice, filter, loudest, mix, peak, ring, seconds, silence, smooth, studio, wind } from "./dsp.mjs";

const { next, range } = dice(35);
const room = studio({ length: 0.36, tail: 0.32, bright: 1.1 });
const [D4, A4, D5, E5, A5, E6] = [293.66, 440, 587.33, 659.26, 880, 1318.5];

/** Each material is a list of [frequency, seconds it rings, strength]. */
const wood = (f, life = 1) => [[f, 0.026 * life, 1], [f * 0.52, 0.03 * life, 0.35], [f * 2.76, 0.012 * life, 0.4], [f * 5.4, 0.006 * life, 0.16]];
const spring = (k = 1) => [[2150 * k, 0.006, 0.6], [3420 * k, 0.0045, 0.5], [5230 * k, 0.003, 0.26]];
const glass = (f, life = 1) => [[f, 0.44 * life, 0.8], [f * 1.0023, 0.4 * life, 0.2], [f * 2.32, 0.16 * life, 0.13], [f * 4.25, 0.06 * life, 0.05]];

/** A strip of silence to put sounds on. */
function strip(length) {
  const out = silence(seconds(length));
  const n = out[0].length;
  const put = (sound, at, gain, pan) => add(out, sound, seconds(at), gain, pan);
  return {
    out,
    /** Something struck. `soft` is where the hammer stops being hard, `rise` makes it swell instead. */
    hit(at, modes, { gain = 1, soft = 7000, rise = 0, pan = 0 } = {}) {
      const sound = new Float64Array(n);
      for (const [f, tau, amp] of modes) ring(sound, { f, tau, amp });
      if (rise) for (let i = 0; i < n; i++) sound[i] *= smooth(clamp(i / seconds(rise)));
      put(filter(sound, "low", soft, { q: 0.6 }), at, gain, pan);
    },
    /** Felt, skin or dust: a breath of noise around one pitch. */
    grain(at, f, tau, gain = 1, pan = 0) {
      const sound = Float64Array.from({ length: seconds(tau * 8) }, (_, i) => (next() * 2 - 1) * Math.exp(-i / seconds(tau)) * clamp(i / 12));
      put(filter(sound, "band", f, { q: 0.7 }), at, gain * 2, pan);
    },
    /** Moving air, different in each ear, and carried from one side to the other by `pan`. */
    air(at, length, shape, gain = 1, pan = 0) {
      const sides = [wind(length, shape, next), wind(length, shape, next)];
      const m = sides[0].length;
      const both = [0, 1].map((s) => sides[s].map((v, i) => {
        const side = pan * smooth(i / m) * 2 - pan;
        return (v * 0.75 + sides[1 - s][i] * 0.35) * (1 + (s ? side : -side) * 0.8);
      }));
      put(both, at, gain, 0);
    },
  };
}
/** Up to `top` and down again, in one curve without a corner. */
const arch = (t, top) => Math.sin(Math.PI * (t < top ? (0.5 * t) / top : 0.5 + (0.5 * (t - top)) / (1 - top))) ** 2;

/** Name: how loud its loudest 60 ms are, how much room, how many versions, and what happens. */
const recipes = {
  hover: [-35, 0.15, 3, (k) => {
    const s = strip(0.07);
    s.grain(0, 1500 * k, 0.004, 0.5);
    s.hit(0, wood(1120 * k, 0.55), { gain: 0.5, soft: 3400 });
    return s.out;
  }],
  press: [-26, 0.22, 3, (k) => {
    const s = strip(0.13);
    s.grain(0, 2600 * k, 0.0014, 0.55);
    s.hit(0, wood(405 * k), { soft: 3600 });
    s.hit(0.008, spring(k), { gain: 0.24 });
    return s.out;
  }],
  release: [-29, 0.2, 3, (k) => {
    const s = strip(0.11);
    s.grain(0, 3300 * k, 0.0012, 0.4);
    s.hit(0, spring(1.12 * k), { gain: 0.22 });
    s.hit(0.004, wood(590 * k, 0.65), { gain: 0.7, soft: 4200 });
    return s.out;
  }],
  tick: [-29, 0.14, 3, (k) => {
    const s = strip(0.07);
    s.hit(0, [[2340 * k, 0.005, 0.4], [1240 * k, 0.012, 1], [655 * k, 0.012, 0.55]], { soft: 5200 });
    s.grain(0, 3000 * k, 0.001, 0.25);
    return s.out;
  }],
  swipe: [-27, 0.3, 3, (k) => {
    const s = strip(0.5);
    s.air(0, 0.46, (t) => [mix(420, 1350 * k, arch(t, 0.42)), arch(t, 0.36)]);
    s.air(0.02, 0.34, (t) => [mix(2600, 1500, t), arch(t, 0.3) ** 2], 0.16);
    return s.out;
  }],
  pickup: [-27, 0.24, 2, (k) => {
    const s = strip(0.34);
    s.air(0, 0.13, (t) => [mix(520, 1500 * k, t), arch(t, 0.6)], 0.8);
    s.hit(0.05, wood(520 * k, 0.8), { gain: 0.36, soft: 2600 });
    s.hit(0.06, glass(D5 * 2, 0.16), { gain: 0.09, rise: 0.012 });
    return s.out;
  }],
  drop: [-19, 0.3, 3, (k) => {
    const s = strip(0.36);
    s.grain(0, 850 * k, 0.008, 0.6);
    s.hit(0, [[128 * k, 0.05, 0.7], [197 * k, 0.045, 0.9], [312 * k, 0.032, 0.8]], { soft: 1500 });
    s.hit(0, wood(468 * k, 1.1), { gain: 0.7, soft: 4600 });
    const again = range(0.058, 0.074);
    s.hit(again, wood(500 * k, 0.8), { gain: 0.13, soft: 2400 });
    s.grain(again, 900, 0.005, 0.08);
    return s.out;
  }],
  /** The lamps come on one after the other, and the glass answers. */
  open: [-21, 0.4, 1, () => {
    const s = strip(1.3);
    s.air(0, 0.78, (t) => [mix(280, 1500, t * t), arch(t, 0.74)], 0.62);
    lamp(s, 0.26, 0.34, 1.04, -0.35);
    lamp(s, 0.44, 0.5, 1, 0.3);
    [[A4, 0.5, 0], [D5, 0.42, -0.4], [A5, 0.3, 0.4], [E6, 0.1, 0.15]].forEach(([f, gain, pan], i) => s.hit(0.42 + i * 0.045, glass(f, 0.62), { gain: gain * 0.6, rise: 0.09, soft: 3600, pan }));
    return s.out;
  }],
  /** The same, backwards and lower: the glass first, one big switch, the air going out. */
  close: [-23, 0.36, 1, () => {
    const s = strip(0.95);
    [[A5, 0.16, 0.35], [D5, 0.34, -0.3], [A4, 0.42, 0.2], [D4, 0.5, 0]].forEach(([f, gain, pan], i) => s.hit(i * 0.055, glass(f, 0.34), { gain: gain * 0.62, rise: 0.02, soft: 2600, pan }));
    s.air(0.02, 0.62, (t) => [mix(1300, 260, Math.sqrt(t)), arch(t, 0.18)], 0.6);
    lamp(s, 0.2, 0.5, 0.86, 0);
    return s.out;
  }],
  left: [-25, 0.3, 1, () => slide(-1)],
  right: [-25, 0.3, 1, () => slide(1)],
  /** A slide switch with two positions, and two notes: the same thing said twice. */
  language: [-25, 0.26, 1, () => {
    const s = strip(0.5);
    for (const [at, f, note, pan] of [[0, 480, D5, -0.45], [0.1, 610, E5, 0.45]]) {
      s.grain(at, 2700, 0.0014, 0.4, pan);
      s.hit(at, wood(f), { gain: 0.7, soft: 3800, pan });
      s.hit(at + 0.004, glass(note, 0.22), { gain: 0.26, rise: 0.008, soft: 3200, pan });
    }
    return s.out;
  }],
  on: [-23, 0.4, 1, () => {
    const s = strip(1.15);
    lamp(s, 0, 0.42, 1, 0);
    s.hit(0.07, [[D4, 0.3, 0.5], [D4 / 2, 0.3, 0.3]], { gain: 0.5, rise: 0.12 });
    s.hit(0.08, glass(D5, 0.6), { gain: 0.42, rise: 0.014, soft: 3400, pan: -0.3 });
    s.hit(0.2, glass(A5, 0.62), { gain: 0.34, rise: 0.014, soft: 3400, pan: 0.3 });
    return s.out;
  }],
  off: [-24, 0.3, 1, () => {
    const s = strip(0.5);
    s.hit(0, glass(A4, 0.26), { gain: 0.42, rise: 0.012, soft: 2600, pan: 0.2 });
    s.hit(0.09, glass(D4, 0.28), { gain: 0.5, rise: 0.012, soft: 2200, pan: -0.2 });
    lamp(s, 0.15, 0.42, 0.88, 0);
    return s.out;
  }],
  light: [-19, 0.42, 2, (k) => {
    const s = strip(0.75);
    lamp(s, 0.012, 1, k, 0);
    // The filament, half a breath later.
    s.hit(0.15, glass(2349 * k, 0.12), { gain: 0.02, pan: 0.4 });
    return s.out;
  }],
  glass: [-25, 0.42, 3, (k) => {
    const s = strip(1.35);
    s.grain(0, 1500, 0.009, 0.16);
    s.hit(0, glass(A5, 1).map(([f, tau, amp], i) => [f, tau * (i > 1 ? k : 1), amp * (i > 1 ? range(0.6, 1.5) : 1)]), { gain: 0.6, rise: 0.007, soft: 5200 });
    s.hit(0, glass(A4, 0.5), { gain: 0.16, rise: 0.02 });
    return s.out;
  }],
  /** Mirror up, first curtain, second curtain, mirror down. */
  shutter: [-22, 0.24, 2, (k) => {
    const s = strip(0.32);
    s.hit(0, wood(255 * k, 0.9), { gain: 0.8, soft: 2400 });
    s.grain(0, 1500, 0.003, 0.4);
    s.grain(0.024, 3900 * k, 0.0018, 0.8, -0.3);
    s.hit(0.024, spring(1.06 * k), { gain: 0.34, pan: -0.3 });
    s.grain(0.026, 2300, 0.016, 0.1);
    s.grain(0.088, 3500 * k, 0.002, 0.75, 0.3);
    s.hit(0.088, spring(0.94 * k), { gain: 0.36, pan: 0.3 });
    s.hit(0.122, wood(228 * k, 0.9), { gain: 0.66, soft: 1900 });
    s.grain(0.122, 1100, 0.004, 0.3);
    return s.out;
  }],
  /** The end of a strip: felt on a wooden stop. It says “that’s all”, never “wrong”. */
  end: [-26, 0.2, 2, (k) => {
    const s = strip(0.3);
    for (const [at, f, gain] of [[0, 300, 1], [0.078, 262, 0.42]]) {
      s.grain(at, 620, 0.009, 0.34 * gain);
      s.hit(at, [[f * k, 0.03, 1], [f * 0.55 * k, 0.036, 0.6], [f * 2.02 * k, 0.014, 0.3]], { gain, soft: 1300 });
    }
    return s.out;
  }],
};

/** The big switch on a studio lamp: a spring that gives, then the weight behind it. */
function lamp(s, at, gain, k, pan) {
  s.grain(at - 0.012 < 0 ? at : at - 0.012, 2300 * k, 0.002, 0.2 * gain, pan);
  s.hit(at, [[142 * k, 0.055, 0.8], [231 * k, 0.045, 1], [372 * k, 0.034, 0.8], [640 * k, 0.018, 0.5]], { gain, soft: 2600, pan });
  s.hit(at, [[1730 * k, 0.018, 0.4], [2660 * k, 0.012, 0.3], [4100 * k, 0.006, 0.2]], { gain: gain * 0.42, pan });
  s.grain(at, 1700, 0.004, gain * 0.4, pan);
}

/** A slide going through a viewer: air, then it seats. */
function slide(way) {
  const s = strip(0.62);
  s.air(0, 0.44, (t) => [way > 0 ? mix(430, 1050, t) : mix(980, 400, t), arch(t, 0.46)], 1, way * 0.8);
  s.hit(0.33, wood(way > 0 ? 400 : 356, 0.9), { gain: 0.24, soft: 2300, pan: way * 0.5 });
  s.hit(0.337, spring(way > 0 ? 1 : 0.92), { gain: 0.05, pan: way * 0.5 });
  return s.out;
}

/** Everything on one strip, with where each piece starts and how long it lasts. */
export function effects() {
  const GAP = 0.08;
  // A single click at the very start. Browsers disagree about the silence an encoder adds, so sound.ts looks for it.
  const MARK = 0.1;
  let at = 0.3;
  const pieces = [];
  const names = {};
  for (const [name, [level, wet, count, make]] of Object.entries(recipes)) {
    names[name] = [];
    for (let v = 0; v < count; v++) {
      const dry = make([1, 0.955, 1.05][v]);
      const n = dry[0].length;
      const sound = [0, 1].map((s) => {
        const hall = convolve(dry[s], room[s]);
        return dry[s].map((v, i) => (v + hall[i] * wet * 0.5) * smooth(clamp((n - i) / (n * 0.22))));
      });
      const gain = db(level - loudest(sound, 0.06));
      const out = sound.map((side) => side.map((v) => v * gain));
      pieces.push([at, out]);
      names[name].push([+at.toFixed(4), +(n / RATE).toFixed(3)]);
      console.log(`${name.padEnd(9)} ${(n / RATE).toFixed(2)} s  peak ${(20 * Math.log10(peak(out))).toFixed(1)} dB`);
      at += n / RATE + GAP;
    }
  }
  // Air that goes round for as long as a finger keeps moving. It is a bit longer than its loop on both sides.
  const [EDGE, LOOP] = [0.12, 1.4];
  const round = seconds(LOOP);
  const air = [0, 1].map(() => {
    const side = Float64Array.from({ length: round }, () => next() * 2 - 1);
    for (const [type, f] of [["high", 240], ["low", 1500], ["low", 5200]]) filter(side, type, f, { q: 0.55, around: true });
    return side;
  });
  const calm = db(-20 - loudest(air, LOOP));
  pieces.push([at, air.map((side) => Float64Array.from({ length: round + seconds(EDGE * 2) }, (_, i) => side[(i - seconds(EDGE) + round) % round] * calm * smooth(clamp(i / 2000)) * smooth(clamp((round + seconds(EDGE * 2) - i) / 2000))))]);
  const loop = [+(at + EDGE).toFixed(4), LOOP];
  at += LOOP + EDGE * 2 + 0.1;

  const sides = silence(seconds(at));
  for (const side of sides) [0.4, 0.8, 0.4].forEach((v, i) => (side[seconds(MARK) - 1 + i] = v));
  for (const [from, sound] of pieces) add(sides, sound, seconds(from));
  return { sides, sheet: { mark: MARK, air: loop, names } };
}

