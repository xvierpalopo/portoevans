/** Tiny synthesised sounds. Nothing is created until the visitor turns sound on. */
export type Sfx = ReturnType<typeof createSfx>;

export function createSfx() {
  let ctx: AudioContext | null = null;
  let on = false;

  function tone(from: number, to: number, length: number, gain: number, type: OscillatorType = "sine", delay = 0) {
    if (!on || !ctx) return;
    const t = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const amp = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(from, t);
    osc.frequency.exponentialRampToValueAtTime(to, t + length);
    amp.gain.setValueAtTime(0.0001, t);
    amp.gain.exponentialRampToValueAtTime(gain, t + 0.006);
    amp.gain.exponentialRampToValueAtTime(0.0001, t + length);
    osc.connect(amp).connect(ctx.destination);
    osc.start(t);
    osc.stop(t + length + 0.02);
  }

  function air(length: number, gain: number) {
    if (!on || !ctx) return;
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
    source.connect(filter).connect(amp).connect(ctx.destination);
    source.start(t);
  }

  return {
    set(next: boolean) {
      on = next;
      if (on) {
        ctx ??= new AudioContext();
        void ctx.resume();
        tone(520, 780, 0.09, 0.08);
      }
    },
    grab: () => tone(260, 420, 0.07, 0.1),
    drop: () => tone(380, 240, 0.08, 0.06),
    throw: () => air(0.28, 0.35),
    bonk(power: number) {
      tone(210, 70, 0.2, 0.22 + 0.2 * power);
      tone(900, 420, 0.05, 0.06, "triangle");
    },
    open() {
      tone(392, 392, 0.16, 0.07, "triangle");
      tone(587, 587, 0.22, 0.07, "triangle", 0.07);
    },
    close: () => tone(440, 294, 0.14, 0.06, "triangle"),
    destroy: () => void ctx?.close(),
  };
}
