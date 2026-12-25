/**
 * The music under the site. Twenty-four slow bars in D: an electric piano holds the chords, a felt upright sings over it
 * and stops to breathe, a soft bass walks underneath, and a tape flute answers in the middle eight. Written and
 * synthesised here, so there is no sample and no licence behind it.
 *
 * Phone speakers lose nearly everything under 250 Hz. The tune therefore sits between 440 and 880 Hz, and every low
 * note carries overtones a phone can still play, while headphones get the real bottom.
 */
import { RATE, TAU, add, clamp, convolve, dice, filter, hz, ring, seconds, silence, smooth, studio, wind } from "./dsp.mjs";

const BEAT = 60 / 72;
const BARS = 24;
export const LENGTH = BARS * 4 * BEAT;
const N = seconds(LENGTH);
const { next, range, bell } = dice(72);

/** Bass note, the chord above it, and sometimes the chord it turns into on the third beat. MIDI numbers. */
const chords = [
  [43, [59, 62, 66, 69]],
  [45, [55, 59, 62, 66]],
  [42, [57, 59, 61, 64]],
  [35, [57, 61, 62, 66]],
  [40, [55, 59, 62, 66]],
  [45, [55, 59, 62, 64], [55, 59, 61, 64]],
  [38, [54, 57, 61, 64]],
  [38, [57, 60, 64, 67], [57, 60, 64, 66]],
  // The middle eight opens on the same chord and then lets a cloud pass: G minor, once.
  [43, [59, 62, 66, 69]],
  [43, [58, 62, 64, 69]],
  [42, [57, 62, 64, 66]],
  [35, [57, 61, 62, 66]],
  [40, [55, 59, 62, 66]],
  [42, [57, 59, 61, 64]],
  [43, [59, 62, 66, 69]],
  [45, [55, 59, 62, 66], [55, 59, 61, 64]],
  [43, [54, 57, 59, 62]],
  [45, [55, 59, 62, 66]],
  [42, [57, 59, 61, 64]],
  [35, [57, 61, 62, 66]],
  [40, [55, 59, 62, 66]],
  [45, [55, 59, 62, 64], [55, 59, 61, 64]],
  [38, [54, 57, 61, 64]],
  [38, [54, 59, 64, 69]],
];

/** How the left and right hand touch a chord: beat, which of its notes, how hard. */
const touches = {
  rest: [[0, "0123", 0.55]],
  lean: [[0, "0123", 0.52], [2.5, "23", 0.3]],
  rock: [[0, "012", 0.5], [1.5, "3", 0.32], [3, "12", 0.27]],
  roll: [[0, "0", 0.46], [0.5, "1", 0.36], [1, "2", 0.38], [1.5, "3", 0.42], [3, "2", 0.24]],
  turn: [[0, "0123", 0.5], [2, "0123", 0.36]],
};
const hands = ["lean", "rock", "rest", "lean", "rock", "turn", "roll", "turn", "rest", "lean", "roll", "rest", "rock", "lean", "roll", "turn", "roll", "lean", "rest", "rock", "lean", "turn", "rest", "roll"];

/** How much every bar gives. It opens softly, leans into the middle eight and lets go at the end. */
const breath = [0.84, 0.88, 0.94, 0.9, 0.96, 0.98, 0.86, 0.74, 0.94, 0.86, 0.98, 0.94, 1.02, 1.06, 1.14, 1, 0.92, 0.94, 1, 1, 0.96, 0.9, 0.78, 0.62];

/** The tune: bar, beat, note, how many beats it rings, how hard. */
const tune = [
  [0, 1, 74, 0.5, 0.5], [0, 1.5, 76, 0.5, 0.52], [0, 2, 78, 1.5, 0.66], [0, 3.5, 76, 0.5, 0.44],
  [1, 0, 74, 1.5, 0.55], [1, 1.5, 71, 2.4, 0.5],
  [2, 1, 69, 0.5, 0.42], [2, 1.5, 73, 1, 0.52], [2, 2.5, 76, 1.5, 0.6],
  [3, 0, 74, 1, 0.5], [3, 1, 73, 0.5, 0.44], [3, 1.5, 69, 2.4, 0.48],
  [4, 1, 71, 0.5, 0.46], [4, 1.5, 74, 0.5, 0.5], [4, 2, 78, 1.5, 0.64], [4, 3.5, 76, 0.5, 0.46],
  [5, 0, 74, 1, 0.5], [5, 1, 76, 0.5, 0.46], [5, 1.5, 71, 1.5, 0.46], [5, 3, 73, 1, 0.44],
  [6, 0, 69, 3.6, 0.54], [6, 0.03, 66, 3.6, 0.3],
  [7, 2.5, 66, 0.5, 0.34], [7, 3, 69, 0.5, 0.38], [7, 3.5, 71, 0.5, 0.42],
  [8, 0, 74, 2, 0.58], [8, 2, 71, 0.5, 0.42], [8, 2.5, 69, 1.5, 0.48],
  [9, 0, 70, 1.5, 0.54], [9, 1.5, 69, 0.5, 0.42], [9, 2, 64, 2, 0.42],
  [10, 0.5, 66, 0.5, 0.38], [10, 1, 69, 0.5, 0.44], [10, 1.5, 76, 2.4, 0.6],
  [11, 0, 74, 1.5, 0.5], [11, 1.5, 73, 0.5, 0.42], [11, 2, 66, 2, 0.42],
  [12, 1, 67, 0.5, 0.42], [12, 1.5, 71, 0.5, 0.48], [12, 2, 74, 1, 0.54], [12, 3, 78, 1, 0.6],
  [13, 0, 76, 1.5, 0.58], [13, 1.5, 73, 0.5, 0.46], [13, 2, 69, 2, 0.46],
  [14, 0.5, 71, 0.5, 0.46], [14, 1, 74, 0.5, 0.54], [14, 1.5, 81, 2, 0.7], [14, 3.5, 78, 0.5, 0.52],
  [15, 0, 76, 2.4, 0.56], [15, 2.5, 74, 0.5, 0.42], [15, 3, 71, 1, 0.42],
  [16, 1, 74, 0.5, 0.48], [16, 1.5, 78, 2, 0.62], [16, 3.5, 76, 0.5, 0.42],
  [17, 0, 74, 0.5, 0.48], [17, 0.5, 76, 0.5, 0.46], [17, 1, 71, 2.8, 0.48],
  [18, 1.5, 73, 0.5, 0.44], [18, 2, 76, 1, 0.54], [18, 3, 81, 1, 0.56],
  [19, 0, 78, 1.5, 0.58], [19, 1.5, 74, 0.5, 0.44], [19, 2, 73, 1, 0.44], [19, 3, 69, 1, 0.4],
  [20, 1, 71, 0.5, 0.42], [20, 1.5, 74, 0.5, 0.46], [20, 2, 78, 1, 0.56], [20, 3, 79, 0.5, 0.48], [20, 3.5, 78, 0.5, 0.44],
  [21, 0, 76, 1.5, 0.52], [21, 1.5, 74, 0.5, 0.42], [21, 2, 73, 1.4, 0.42], [21, 3.5, 71, 0.5, 0.34],
  [22, 0, 69, 2, 0.5], [22, 2, 76, 2, 0.36],
  // Then nothing for a bar but the end of a chord.
  [23, 1.5, 81, 2.5, 0.2],
];

/** The answer in the middle eight, in long notes that move by a step. */
const answer = [[8, 0, 66, 4], [9, 0, 64, 4], [10, 0, 62, 4], [11, 0, 61, 4], [12, 0, 59, 4], [13, 0, 61, 4], [14, 0, 62, 4], [15, 0, 62, 2], [15, 2, 61, 2.4]];

/** Off-beats fall a little late, and each eight bars push forward and then lean back. Nobody plays to a clock. */
function when(bar, beat) {
  const late = beat % 1 === 0.5 ? 0.045 : 0;
  return (bar * 4 + beat + late) * BEAT + 0.055 * Math.sin((TAU * (bar + beat / 4)) / 8);
}

/** A tine in front of a pickup. The harder it swings the more the pickup bends it, which is the whole sound. */
function electric(midi, loud, hold) {
  const f = hz(midi);
  const n = seconds(hold + 0.6);
  const tine = new Float64Array(n);
  const tau = clamp(2.7 * 2 ** ((52 - midi) / 18), 0.7, 3.4);
  const swing = 0.2 + 0.62 * loud;
  ring(tine, { f, tau, amp: swing * 0.8 });
  ring(tine, { f: f * 1.0007, tau: tau * 1.4, amp: swing * 0.2 });
  ring(tine, { f: f * 6.27, tau: 0.11, amp: 0.011 * loud });
  const out = new Float64Array(n);
  const w = RATE / (TAU * f);
  for (let i = 1; i < n; i++) {
    const u = (tine[i] - 0.34) / 0.8;
    const t = i / RATE;
    out[i] = ((-2 * u) / (1 + u * u) ** 2) * (tine[i] - tine[i - 1]) * w * smooth(clamp(t / 0.004)) * (t > hold ? Math.exp((hold - t) / 0.09) : 1);
  }
  return out;
}

/** An upright with the practice felt down: two strings a hair apart, a soft hammer, and the wood behind it. */
function upright(midi, loud, hold) {
  const f = hz(midi);
  const n = seconds(hold + 0.9);
  const strings = silence(n);
  const stiff = 0.0005 * 2 ** ((midi - 60) / 9);
  const felt = 760 + 1350 * loud;
  for (let h = 1; h <= 24; h++) {
    const fh = f * h * Math.sqrt(1 + stiff * h * h);
    if (fh > 7000) break;
    const amp = (Math.abs(Math.sin(Math.PI * h * 0.117)) + 0.03) / h ** 0.35 / (1 + (fh / felt) ** 2);
    const tau = 1 / (0.75 + (fh / 620) ** 1.1);
    for (const s of [0, 1]) {
      const detune = 2 ** (((s ? 1 : -1) * (0.45 + 0.25 * next())) / 1200);
      const part = new Float64Array(n);
      // It starts to fade fast and then thinks better of it, as two strings on one bridge do.
      ring(part, { f: fh * detune, tau, amp: amp * 0.78 });
      ring(part, { f: fh * detune, tau: tau * 3.1, amp: amp * 0.22 });
      for (let i = 0; i < n; i++) {
        strings[s][i] += part[i];
        strings[1 - s][i] += part[i] * 0.45;
      }
    }
  }
  const knock = new Float64Array(n);
  for (const [fk, tau, amp] of [[104, 0.05, 0.5], [171, 0.042, 0.6], [246, 0.036, 0.6], [352, 0.028, 0.5], [530, 0.018, 0.34]]) ring(knock, { f: fk * range(0.97, 1.03), tau, amp: amp * 0.055 * (0.6 + loud) });
  // Felt on wire, and at the end the damper coming back down.
  const brush = filter(Float64Array.from({ length: seconds(0.05) }, (_, i) => (next() * 2 - 1) * Math.exp(-i / seconds(0.011))), "low", 1100);
  brush.forEach((v, i) => {
    knock[i] += v * 0.05 * (0.4 + loud);
    knock[seconds(hold) + i] += v * 0.018;
  });
  const arrive = 0.0085 - 0.004 * loud;
  return strings.map((side) => side.map((v, i) => {
    const t = i / RATE;
    return v * smooth(clamp(t / arrive)) * (t > hold ? Math.exp((hold - t) / 0.16) : 1) * (0.25 + 0.95 * loud) + knock[i];
  }));
}

function bass(midi, loud, hold) {
  const f = hz(midi);
  const n = seconds(hold + 0.4);
  const out = new Float64Array(n);
  for (let h = 1; h <= 14 && f * h < 1500; h++) ring(out, { f: f * h * (1 + 0.00006 * h * h), tau: 1.9 / (1 + 0.42 * (h - 1)), amp: [0, 1, 0.62, 0.42, 0.3, 0.2, 0.14][h] ?? 0.55 / h, phase: h * 0.3 });
  return out.map((v, i) => {
    const t = i / RATE;
    return v * loud * smooth(clamp(t / 0.014)) * (t > hold ? Math.exp((hold - t) / 0.1) : 1);
  });
}

/** Three flutes on an old tape machine, never quite together. */
function flute(midi, hold) {
  const n = seconds(hold + 0.7);
  const out = silence(n);
  for (const [pan, cents] of [[-0.6, -4], [0, 1], [0.6, 5]]) {
    const pace = range(4.4, 5.2);
    const late = range(0, 0.05);
    const l = Math.cos(((pan + 1) * Math.PI) / 4);
    const r = Math.sin(((pan + 1) * Math.PI) / 4);
    let turn = next() * TAU;
    for (let i = 0; i < n; i++) {
      const t = i / RATE - late;
      const shake = 5 * smooth(clamp((t - 0.5) / 0.9)) * Math.sin(TAU * pace * t);
      turn += (TAU * hz(midi) * 2 ** ((cents + shake) / 1200)) / RATE;
      const v = (Math.sin(turn) + 0.26 * Math.sin(2 * turn + 0.4) + 0.13 * Math.sin(3 * turn + 1) + 0.035 * Math.sin(4 * turn)) * smooth(clamp(t / 0.42)) * smooth(clamp((hold + 0.6 - t) / 0.7));
      out[0][i] += v * l;
      out[1][i] += v * r;
    }
  }
  const lips = wind(hold + 0.7, (t) => [hz(midi) * 2.4, smooth(clamp(t * 6)) * smooth(clamp((1 - t) * 5))], next, 1.6);
  return out.map((side) => side.map((v, i) => v + lips[i] * 0.05));
}

export function music() {
  const keys = silence(N);
  const piano = silence(N);
  const low = silence(N);
  const reply = silence(N);

  chords.forEach(([root, chord, turned], bar) => {
    const touch = touches[hands[bar]];
    touch.forEach(([beat, which, loud], i) => {
      const notes = (turned && beat >= 2 ? turned : chord).filter((_, k) => which.includes(String(k)));
      notes.forEach((midi, k) => {
        // Rolled from the bottom, a few hundredths of a second, never twice the same.
        const at = when(bar, beat) + k * range(0.009, 0.026) + bell() * 0.004;
        // A note rings until the hand needs its key again, or until the chord changes.
        const again = touch.slice(i + 1).find(([b, w]) => turned && b >= 2 ? true : [...which][k] && w.includes([...which][k]));
        const hold = when(bar, again ? again[0] : 4) - at + (again ? -0.03 : 0.05);
        add(keys, electric(midi, clamp(loud * breath[bar] * range(0.88, 1.12) * (k === notes.length - 1 ? 1.08 : 0.94)), hold), seconds(at), 0.3, (midi - 61) / 18, true);
      });
    });
    const steps = [[0, root, 0.62], bar % 3 === 1 ? [2.5, root + 7, 0.3] : bar % 3 === 2 ? [2, root + 12, 0.27] : [3, root, 0.3]];
    // Before the tune starts again, a step up into it.
    if (bar === BARS - 1) steps.push([3.5, 42, 0.26]);
    steps.forEach(([beat, midi, loud], i) => add(low, bass(midi, loud * breath[bar], ((steps[i + 1]?.[0] ?? 4) - beat - 0.06) * BEAT), seconds(when(bar, beat) + 0.006 + bell() * 0.005), 0.2, 0, true));
  });
  for (const [bar, beat, midi, beats, loud] of tune) {
    // The singer sits just behind the beat.
    const at = when(bar, beat) + 0.014 + bell() * 0.009;
    // High strings are short and thin. They get a little help, or the top of the tune would sink.
    add(piano, upright(midi, clamp(loud * breath[bar] * range(0.93, 1.07)), beats * BEAT + 0.22), seconds(at), 0.29 * 2 ** ((midi - 72) / 32), (midi - 73) / 40, true);
  }
  for (const [bar, beat, midi, beats] of answer) add(reply, flute(midi, beats * BEAT), seconds(when(bar, beat)), 0.026, 0.12, true);

  // Wood: a sixtieth of a second of soundboard, different on each side.
  const board = [0, 1].map(() => {
    const out = new Float64Array(seconds(0.12));
    for (let i = 0; i < 70; i++) {
      const f = 90 * 34 ** next();
      const tau = range(0.004, 0.012);
      // Even in height, or one note would jump out of the tune.
      ring(out, { f, tau, amp: (range(-1, 1) * 0.8) / (tau * RATE) });
    }
    return out;
  });
  piano.forEach((side, s) => convolve(side, board[s], true).forEach((v, i) => (side[i] += v)));

  // The electric piano swings slowly from side to side. One side gives what the other takes, so mono never pumps.
  const swing = (TAU * Math.round(2.4 * LENGTH)) / LENGTH;
  for (let i = 0; i < N; i++) {
    const lean = 0.26 * Math.sin((swing * i) / RATE);
    keys[0][i] *= 1 + lean;
    keys[1][i] *= 1 - lean;
  }
  for (const side of keys) {
    filter(side, "bell", 320, { q: 0.8, gain: -2, around: true });
    filter(side, "low", 4200, { q: 0.6, around: true });
  }
  for (const side of piano) {
    filter(side, "high", 130, { around: true });
    filter(side, "bell", 420, { q: 0.9, gain: -1.5, around: true });
  }
  for (const side of reply) filter(side, "low", 2600, { q: 0.6, around: true });

  const room = studio({ length: 2.4, tail: 1.9, bright: 0.8 });
  const dry = [0, 1].map((s) => keys[s].map((v, i) => v + piano[s][i] + low[s][i] + reply[s][i]));
  const send = [0, 1].map((s) => keys[s].map((v, i) => v * 0.1 + piano[s][i] * 0.2 + reply[s][i] * 0.4 + low[s][i] * 0.02));
  const wet = send.map((side, s) => convolve(side, room[s], true));

  // The hush of the room itself, breathing once every eight bars. No crackle.
  const hush = [0, 1].map(() => {
    const side = Float64Array.from({ length: N }, () => next() * 2 - 1);
    filter(side, "high", 500, { q: 0.5, around: true });
    filter(side, "low", 3800, { q: 0.5, around: true });
    return side.map((v, i) => v * 0.003 * (1 + 0.35 * Math.sin((TAU * 3 * i) / N)));
  });

  const sum = dry.map((side, s) => side.map((v, i) => v + wet[s][i] + hush[s][i]));
  return tape(sum);
}

/** Tape: it drifts by a cent or two, rounds the loudest tips and gives the bottom a little hump. */
function tape(sides) {
  const cycles = (perSecond) => (TAU * Math.round(perSecond * LENGTH)) / N;
  const [slow, slower, quick] = [cycles(0.55), cycles(0.21), cycles(6.1)];
  return sides.map((side) => {
    const out = new Float64Array(N);
    for (let i = 0; i < N; i++) {
      const at = i + RATE * (0.0003 * Math.sin(slow * i) + 0.0005 * Math.sin(slower * i + 1) + 0.000008 * Math.sin(quick * i));
      const k = Math.floor(at);
      const t = at - k;
      const [a, b, c, d] = [-1, 0, 1, 2].map((o) => side[(k + o + N) % N]);
      const v = b + 0.5 * t * (c - a + t * (2 * a - 5 * b + 4 * c - d + t * (3 * (b - c) + d - a)));
      // A little uneven, so it adds warmth below before it adds edge above.
      out[i] = Math.tanh(1.15 * v + 0.06) - Math.tanh(0.06);
    }
    filter(out, "high", 34, { around: true });
    filter(out, "bell", 88, { q: 0.8, gain: 1.4, around: true });
    filter(out, "top", 6500, { gain: -3, around: true });
    return out;
  });
}
