import { LADDER, hertz, mixer } from "@/lib/sound";

/**
 * Small synthesised sounds, in the scale of the music, so none of them can clash with it. Every call does nothing until
 * the visitor turns sound on. Import and call, there is nothing to set up.
 */
type Kit = { ctx: BaseAudioContext; noise: AudioBuffer; felt: PeriodicWave };
let kit: Kit | null = null;
function tools(ctx: BaseAudioContext) {
  if (kit?.ctx === ctx) return kit;
  const noise = ctx.createBuffer(1, ctx.sampleRate * 1.5, ctx.sampleRate);
  const data = noise.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  // A sine with a little of its first overtones, which is what a phone speaker can still play of a low note.
  return (kit = { ctx, noise, felt: ctx.createPeriodicWave(new Float32Array(5), new Float32Array([0, 1, 0.24, 0.09, 0.02])) });
}

type Tone = { to?: number; length: number; gain: number; soft?: number; delay?: number; hold?: number };
/** One note, or a slide from one to the other. `soft` is how long it takes to arrive. */
function tone(from: number, { to = from, length, gain, soft = 0.012, delay = 0, hold }: Tone) {
  const desk = mixer(hold);
  if (!desk) return;
  const { ctx, out } = desk;
  const t = ctx.currentTime + delay;
  const osc = new OscillatorNode(ctx, { periodicWave: tools(ctx).felt, frequency: from });
  const amp = new GainNode(ctx, { gain: 0 });
  osc.frequency.setValueAtTime(from, t);
  osc.frequency.exponentialRampToValueAtTime(to, t + length);
  amp.gain.setValueAtTime(0, t);
  amp.gain.linearRampToValueAtTime(gain, t + soft);
  amp.gain.setTargetAtTime(0, t + soft, (length - soft) / 4);
  osc.connect(amp).connect(out);
  osc.start(t);
  osc.stop(t + length * 1.5);
}

type Air = { length: number; gain: number; from: number; to: number; peak?: number; pan?: number; hold?: number };
/** Moving air. `peak` is where it is loudest, from 0 to 1; `pan` is the side it ends on. */
function air({ length, gain, from, to, peak = 0.5, pan = 0, hold }: Air) {
  const desk = mixer(hold);
  if (!desk) return;
  const { ctx, out } = desk;
  const t = ctx.currentTime;
  const source = new AudioBufferSourceNode(ctx, { buffer: tools(ctx).noise, loop: true });
  const filter = new BiquadFilterNode(ctx, { type: "bandpass", frequency: from, Q: 0.9 });
  // A band-pass still lets some hiss through on top, right where a phone speaker is loudest.
  const dark = new BiquadFilterNode(ctx, { type: "lowpass", frequency: Math.max(from, to) * 1.15, Q: 0.5 });
  const amp = new GainNode(ctx, { gain: 0 });
  const side = new StereoPannerNode(ctx, { pan: -pan });
  filter.frequency.setValueAtTime(from, t);
  filter.frequency.exponentialRampToValueAtTime(to, t + length);
  amp.gain.setValueAtTime(0, t);
  amp.gain.linearRampToValueAtTime(gain, t + length * peak);
  amp.gain.linearRampToValueAtTime(0, t + length);
  side.pan.setValueAtTime(-pan, t);
  side.pan.linearRampToValueAtTime(pan, t + length);
  source.connect(filter).connect(dark).connect(amp).connect(side).connect(out);
  source.start(t, Math.random());
  source.stop(t + length);
}

const D4 = 293.66;
const FS4 = 369.99;
const A4 = 440;
const B4 = 493.88;
const D5 = 587.33;
const FS5 = 739.99;
const A5 = 880;

let rung = -1;
let since = 0;

export const sfx = {
  hello() {
    tone(D5, { length: 0.4, gain: 0.07 });
    tone(A5, { length: 0.5, gain: 0.045, delay: 0.11 });
  },
  grab: () => tone(D4, { to: A4, length: 0.12, gain: 0.09 }),
  drop: () => tone(FS4, { to: D4, length: 0.14, gain: 0.07 }),
  throw: () => air({ length: 0.34, gain: 0.42, from: 420, to: 1050, peak: 0.4 }),
  bonk(power: number) {
    tone(D4, { to: D4 / 2, length: 0.22, gain: 0.16 + 0.12 * power, soft: 0.006 });
    tone(D5, { to: D4, length: 0.13, gain: 0.07 + 0.05 * power, soft: 0.007 });
    air({ length: 0.08, gain: 0.14 + 0.14 * power, from: 640, to: 320, peak: 0.12 });
  },
  open() {
    tone(A4, { length: 0.34, gain: 0.06 });
    tone(D5, { length: 0.46, gain: 0.06, delay: 0.08 });
  },
  /** Paging to a neighbour: up for next, down for previous. */
  page: (way: number) => tone(way > 0 ? A4 : B4, { to: way > 0 ? B4 : A4, length: 0.18, gain: 0.055 }),
  close: () => tone(A4, { to: D4, length: 0.24, gain: 0.055 }),

  /** The camera goes into a screen. 0.8 seconds, and the chord lands when the picture does. */
  enter() {
    air({ length: 0.85, gain: 0.26, from: 260, to: 950, peak: 0.68, hold: 0.9 });
    tone(D4, { to: A4, length: 0.8, gain: 0.05, soft: 0.42, hold: 0.9 });
    tone(D5, { length: 0.6, gain: 0.05, delay: 0.62, soft: 0.02, hold: 0.9 });
    tone(FS5, { length: 0.7, gain: 0.032, delay: 0.68, soft: 0.02, hold: 0.9 });
  },
  /** And back out. */
  leave() {
    air({ length: 0.7, gain: 0.24, from: 900, to: 280, peak: 0.22, hold: 0.7 });
    tone(A4, { to: D4, length: 0.62, gain: 0.05, soft: 0.05, hold: 0.7 });
  },
  /** Sideways to another page: 1 to the right, -1 to the left. */
  slide(way = 1) {
    air({ length: 0.44, gain: 0.24, from: 450, to: 760, peak: 0.45, pan: Math.sign(way) * 0.55, hold: 0.35 });
    tone(way > 0 ? A4 : B4, { to: way > 0 ? B4 : A4, length: 0.3, gain: 0.03, soft: 0.09, hold: 0.35 });
  },
  /** A detent while something is dragged or scrolled along. Pass how far along it is, from 0 to 1, and it climbs the scale. */
  tick(at = 0.5) {
    const next = Math.round(Math.min(1, Math.max(0, at)) * (LADDER.length - 1));
    const now = performance.now();
    if (now - since < (next === rung ? 160 : 55)) return;
    since = now;
    rung = next;
    tone(hertz(LADDER[next]!), { length: 0.09, gain: 0.032, soft: 0.006, hold: 0 });
  },
};
export type Sfx = typeof sfx;
