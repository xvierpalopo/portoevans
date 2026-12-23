import { createProgram, createTexture, loadImage } from "@/lib/gl";
import { tick } from "@/lib/use-media";

/**
 * The phone hero: every project on one drum, like the strip inside a zoetrope. A thumb spins it,
 * it coasts, and it always stops on a picture. Raw WebGL2, so phones never download Three.js.
 */

export type ReelCard = { thumb: string; video?: string };
export type Reel = { turn(step: number): void; destroy(): void };

type Options = {
  canvas: HTMLCanvasElement;
  cards: ReelCard[];
  onFront(index: number): void;
  onOpen(index: number): void;
  onFail(): void;
};

const ASPECT = 1144 / 720;
const COLS = 20;
/** Part of each step the picture fills. The rest is the gap to its neighbour. */
const FILL = 0.93;
const DISTANCE = 1.75;
const FOCAL = 3.55;
const PAPER = [0xf3 / 255, 0xf4 / 255, 0xef / 255] as const;

const vertex = `
in vec2 grid;
uniform float angle, arc, height, tilt, aspect, lift;
out vec2 uv;
out float face;
void main() {
  uv = grid;
  float a = angle + (grid.x - .5) * arc;
  vec3 p = vec3(sin(a), (grid.y - .5) * height, cos(a));
  face = cos(a);
  float s = sin(tilt), c = cos(tilt);
  p = vec3(p.x, p.y * c - p.z * s, p.y * s + p.z * c);
  float w = ${DISTANCE.toFixed(2)} + 1. - p.z;
  gl_Position = vec4(p.x * ${FOCAL.toFixed(2)}, (p.y + lift) * ${FOCAL.toFixed(2)} * aspect, 0., w);
}`;

const fragment = `
in vec2 uv;
in float face;
uniform sampler2D map;
uniform vec3 paper;
uniform float smear, shown;
out vec4 color;
void main() {
  // An open shutter: the faster the drum turns, the wider each pixel samples along it.
  vec3 c = vec3(0.);
  for (int i = 0; i < 9; i++) c += texture(map, vec2(uv.x + (float(i) / 8. - .5) * smear, uv.y)).rgb;
  c /= 9.;
  vec2 q = abs(uv - .5) * vec2(${ASPECT.toFixed(4)}, 1.) - vec2(${ASPECT.toFixed(4)}, 1.) * .5 + .035;
  float d = length(max(q, 0.)) + min(max(q.x, q.y), 0.) - .035;
  float edge = 1. - smoothstep(-fwidth(d), fwidth(d), d);
  // Pictures on the far side fade into the paper.
  float far = smoothstep(.95, -.9, face) * .8;
  color = vec4(mix(c, paper, far), 1.) * edge * shown;
}`;

const settle = (t: number) => 1 - (1 - t) ** 4;

export function mountReel({ canvas, cards, onFront, onOpen, onFail }: Options): Reel {
  const gl = canvas.getContext("webgl2", { alpha: true, antialias: true, premultipliedAlpha: true });
  if (!gl) throw new Error("No WebGL2");
  const program = createProgram(gl, vertex, fragment);

  const strip = new Float32Array((COLS + 1) * 4);
  for (let i = 0; i <= COLS; i++) strip.set([i / COLS, 0, i / COLS, 1], i * 4);
  gl.bindVertexArray(gl.createVertexArray());
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, strip, gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  gl.clearColor(0, 0, 0, 0);

  const count = cards.length;
  const step = (Math.PI * 2) / count;
  const arc = step * FILL;
  program.set("arc", arc);
  program.set("height", arc / ASPECT);
  program.set("paper", ...PAPER);

  const abort = new AbortController();
  const listen = { signal: abort.signal };
  const textures: (WebGLTexture | null)[] = cards.map(() => null);
  const shownAt = cards.map(() => 0);
  let destroyed = false;

  cards.forEach((card, i) => {
    loadImage(card.thumb).then(
      (image) => {
        if (destroyed) return;
        textures[i] = createTexture(gl, image, true);
        shownAt[i] = performance.now();
      },
      () => {},
    );
  });

  /* ---------- the picture in front plays ---------- */

  // One element, reused. It has to sit in the document or Safari stops advancing frames.
  const video = document.createElement("video");
  for (const name of ["muted", "loop", "playsinline", "webkit-playsinline"]) video.setAttribute(name, "");
  video.muted = true;
  video.preload = "metadata";
  video.setAttribute("aria-hidden", "true");
  video.style.cssText = "position:absolute;left:0;bottom:0;width:1px;height:1px;opacity:.01;pointer-events:none";
  canvas.after(video);
  let playing = -1;
  let frames: WebGLTexture | null = null;
  let lastFrame = -1;

  function playFront(index: number) {
    if (playing === index) return;
    playing = index;
    lastFrame = -1;
    const src = cards[index]!.video;
    if (!src) return video.pause();
    video.src = src;
    video.play().catch(() => {});
  }
  // Low Power Mode refuses autoplay until the page has been touched.
  window.addEventListener("pointerup", () => playing >= 0 && cards[playing]!.video && void video.play().catch(() => {}), listen);

  /* ---------- spin ---------- */

  let target = 0;
  let angle = 0;
  let velocity = 0;
  let front = -1;
  let held = false;
  const born = performance.now();
  const wrap = (i: number) => ((i % count) + count) % count;

  let startX = 0;
  let startAngle = 0;
  let moved = 0;
  let trail: { t: number; x: number }[] = [];
  /** Radians per CSS pixel, so the picture in front stays under the thumb. */
  const grip = () => (2 * (DISTANCE + 0.05)) / (FOCAL * canvas.clientWidth);

  canvas.addEventListener(
    "pointerdown",
    (event) => {
      if (!event.isPrimary) return;
      canvas.setPointerCapture(event.pointerId);
      held = true;
      moved = 0;
      startX = event.clientX;
      startAngle = angle;
      trail = [{ t: event.timeStamp, x: event.clientX }];
    },
    listen,
  );
  canvas.addEventListener(
    "pointermove",
    (event) => {
      if (!held || !event.isPrimary) return;
      const dx = event.clientX - startX;
      moved = Math.max(moved, Math.abs(dx));
      angle = target = startAngle + dx * grip();
      trail.push({ t: event.timeStamp, x: event.clientX });
      while (trail.length > 2 && event.timeStamp - trail[0]!.t > 90) trail.shift();
    },
    listen,
  );
  const release = (event: PointerEvent) => {
    if (!held || !event.isPrimary) return;
    held = false;
    const first = trail[0]!;
    const span = event.timeStamp - first.t;
    velocity = moved > 6 && span > 0 ? ((event.clientX - first.x) / span) * 1000 * grip() : 0;
    // Aim at the picture the drum would coast to.
    target = Math.round((angle + velocity * 0.32) / step) * step;
  };
  canvas.addEventListener("pointerup", release, listen);
  canvas.addEventListener("pointercancel", release, listen);
  canvas.addEventListener(
    "click",
    (event) => {
      if (moved > 6) return;
      const box = canvas.getBoundingClientRect();
      const x = (event.clientX - box.left) / box.width - 0.5;
      if (Math.abs(x) < 0.33) onOpen(wrap(front));
      else turn(x > 0 ? 1 : -1);
    },
    listen,
  );

  function turn(by: number) {
    target = Math.round(target / step - by) * step;
  }

  /* ---------- draw ---------- */

  let last = born;
  let raf = 0;
  let visible = true;
  let scroll = 0;
  const readScroll = () => {
    const box = canvas.getBoundingClientRect();
    scroll = Math.min(1, Math.max(0, 1 - box.bottom / (box.height + 260)));
  };
  window.addEventListener("scroll", readScroll, { signal: abort.signal, passive: true });

  function resize() {
    const ratio = Math.min(window.devicePixelRatio, 2.5);
    canvas.width = Math.round(canvas.clientWidth * ratio);
    canvas.height = Math.round(canvas.clientHeight * ratio);
    gl!.viewport(0, 0, canvas.width, canvas.height);
    program.set("aspect", canvas.width / canvas.height);
    readScroll();
  }

  function frame(now: number) {
    raf = requestAnimationFrame(frame);
    const dt = Math.min(0.04, (now - last) / 1000);
    last = now;
    const before = angle;
    if (!held) {
      // Critically damped, so it never swings past the picture it stops on.
      const pull = 46;
      velocity += (-pull * (angle - target) - 2 * Math.sqrt(pull) * velocity) * dt;
      angle += velocity * dt;
    }
    const entrance = 1 - settle(Math.min(1, (now - born) / 1900));
    const spin = entrance * 9;
    const turning = Math.abs(angle - before) / Math.max(dt, 0.001) + Math.abs(entrance * 14);

    const next = wrap(-Math.round(angle / step));
    if (next !== front && entrance < 0.02) {
      if (front >= 0) tick();
      front = next;
      onFront(front);
    }
    if (front >= 0 && !held && turning < 0.25) playFront(front);

    gl!.clear(gl!.COLOR_BUFFER_BIT);
    program.set("tilt", 0.27 + scroll * 0.45 + entrance * 0.2);
    program.set("lift", 0.13 + scroll * 0.12);
    program.set("smear", Math.min(0.32, Math.max(0, turning - 0.6) * 0.035));

    const order = cards.map((_, i) => i * step + angle + spin).map((a, i) => ({ i, a, z: Math.cos(a) }));
    order.sort((a, b) => a.z - b.z);
    for (const { i, a, z } of order) {
      let texture = textures[i];
      if (!texture) continue;
      if (i === playing && z > 0.9 && video.readyState >= 2 && video.currentSrc.endsWith(cards[i]!.video ?? "-")) {
        if (video.currentTime !== lastFrame) {
          lastFrame = video.currentTime;
          if (frames) {
            gl!.bindTexture(gl!.TEXTURE_2D, frames);
            gl!.texImage2D(gl!.TEXTURE_2D, 0, gl!.RGBA, gl!.RGBA, gl!.UNSIGNED_BYTE, video);
          } else frames = createTexture(gl!, video);
        }
        texture = frames ?? texture;
      }
      gl!.bindTexture(gl!.TEXTURE_2D, texture);
      program.set("angle", a);
      program.set("shown", Math.min(1, (now - shownAt[i]!) / 300));
      gl!.drawArrays(gl!.TRIANGLE_STRIP, 0, (COLS + 1) * 2);
    }
  }

  const setRunning = () => {
    cancelAnimationFrame(raf);
    if (destroyed) return;
    if (visible && !document.hidden) {
      last = performance.now();
      raf = requestAnimationFrame(frame);
      if (playing >= 0 && cards[playing]!.video) void video.play().catch(() => {});
    } else video.pause();
  };
  document.addEventListener("visibilitychange", setRunning, listen);
  canvas.addEventListener("webglcontextlost", (event) => (event.preventDefault(), onFail()), listen);
  const size = new ResizeObserver(resize);
  size.observe(canvas);
  const presence = new IntersectionObserver(([entry]) => {
    visible = entry?.isIntersecting ?? true;
    setRunning();
  });
  presence.observe(canvas);
  resize();

  return {
    turn,
    destroy() {
      destroyed = true;
      abort.abort();
      cancelAnimationFrame(raf);
      size.disconnect();
      presence.disconnect();
      video.pause();
      video.removeAttribute("src");
      video.load();
      video.remove();
      for (const texture of textures) if (texture) gl.deleteTexture(texture);
      if (frames) gl.deleteTexture(frames);
      // React’s development double mount reuses the canvas, so the context itself stays alive.
    },
  };
}
