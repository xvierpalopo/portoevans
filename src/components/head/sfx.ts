import { mixer } from "@/lib/sound";

/** Tiny synthesised sounds, in the same key as the music. Silent until the visitor turns sound on. */
function tone(from: number, to: number, length: number, gain: number, type: OscillatorType = "sine", delay = 0) {
  const desk = mixer();
  if (!desk) return;
  const { ctx, out } = desk;
  const t = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const amp = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(from, t);
  osc.frequency.exponentialRampToValueAtTime(to, t + length);
  amp.gain.setValueAtTime(0.0001, t);
  amp.gain.exponentialRampToValueAtTime(gain, t + 0.006);
  amp.gain.exponentialRampToValueAtTime(0.0001, t + length);
  osc.connect(amp).connect(out);
  osc.start(t);
  osc.stop(t + length + 0.02);
}

function air(length: number, gain: number) {
  const desk = mixer();
  if (!desk) return;
  const { ctx, out } = desk;
  const t = ctx.currentTime;
  const buffer = ctx.createBuffer(1, ctx.sampleRate * length, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * Math.sin((Math.PI * i) / data.length);
  const source = ctx.createBufferSource();
  source.buffer = buffer;
  const filter = ctx.createBiquadFilter();
  filter.type = "bandpass";
  filter.frequency.setValueAtTime(500, t);
  filter.frequency.exponentialRampToValueAtTime(1800, t + length);
  const amp = ctx.createGain();
  amp.gain.value = gain;
  source.connect(filter).connect(amp).connect(out);
  source.start(t);
}

export const sfx = {
  hello: () => tone(587, 880, 0.11, 0.08),
  grab: () => tone(294, 440, 0.07, 0.1),
  drop: () => tone(370, 247, 0.08, 0.06),
  throw: () => air(0.28, 0.35),
  bonk(power: number) {
    tone(220, 73, 0.2, 0.22 + 0.2 * power);
    tone(880, 440, 0.05, 0.06, "triangle");
  },
  open() {
    tone(440, 440, 0.16, 0.07, "triangle");
    tone(587, 587, 0.22, 0.07, "triangle", 0.07);
  },
  /** Paging to a neighbour: up for next, down for previous. */
  page: (way: number) => tone(way > 0 ? 440 : 494, way > 0 ? 494 : 440, 0.1, 0.06, "triangle"),
  close: () => tone(440, 294, 0.14, 0.06, "triangle"),
};
export type Sfx = typeof sfx;
