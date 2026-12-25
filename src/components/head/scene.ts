import * as THREE from "three";
import { FullScreenQuad } from "three/addons/postprocessing/Pass.js";
import { Figure, artMaterial, canvasTexture, loadCast } from "./art";
import { Flick } from "@/lib/spring";
import { glassMaterial, studio, type GlassShared } from "./glass";
import type { Sfx } from "./sfx";
import { GLASS, build, type Thing } from "./things";

const FOV = 28;
const CAMERA = 12;
const STEP = 1 / 120;
const TAU = Math.PI * 2;
/** Where the headline stands: behind everything, so glass can bend it. */
const WALL = -3;
/** Base of the neck in the original drawing. The head turns around this point. */
const NECK = [256, 176] as const;

const { clamp, lerp } = THREE.MathUtils;
/** Turning the open object: radians per px, and how fast a spin dies down. */
const SPIN = 0.009;
const SLOW = 3;
/** An object that is swapped out is off the screen after this many seconds. */
const LEAVE = 0.14;
const wrap = (a: number) => a - TAU * Math.round(a / TAU);
const smooth = (t: number) => t * t * (3 - 2 * t);

export type Mode = "orbit" | "tidy";

type Options = {
  canvas: HTMLCanvasElement;
  headline: HTMLElement;
  /** On phones this paragraph sits between the headline and his hair. */
  intro: HTMLElement;
  ids: readonly string[];
  /** One real button per object. The engine only moves them. */
  tags: readonly HTMLElement[];
  sfx: Sfx;
  still: boolean;
  onHold: (index: number | null) => void;
  onOpen: (index: number) => void;
  onHit: () => void;
  /** A sideways pull next to the open object, in px, and the speed it was let go with. */
  onPull: (dx: number) => void;
  onRelease: (speed: number) => void;
  /** The page repaints itself in the same colour, frame by frame. */
  onGround: (color: string) => void;
};

/** A value that chases its target like a spring. */
class Spring {
  v = 0;
  constructor(
    public x: number,
    public to = x,
    private k = 120,
    private c = 14,
  ) {}
  step(dt: number) {
    this.v += ((this.to - this.x) * this.k - this.v * this.c) * dt;
    this.x += this.v * dt;
  }
}

type Body = {
  id: string;
  thing: Thing;
  meshes: THREE.Object3D[];
  blob: THREE.Mesh;
  pos: THREE.Vector3;
  vel: THREE.Vector3;
  rot: THREE.Vector3;
  spin: THREE.Vector3;
  size: Spring;
  radius: number;
  /** Wide things are drawn a little smaller, so all eight carry the same weight. */
  trim: number;
  state: "home" | "held" | "thrown";
  since: number;
  born: number;
  poke: number;
  hits: number;
  /** When it was swapped out for its neighbour. */
  gone: number;
};

const drawables = (root: THREE.Object3D) => {
  const list: THREE.Object3D[] = [];
  root.traverse((n) => {
    if (!(n instanceof THREE.Mesh)) return;
    n.frustumCulled = false;
    // Everything joins one painter's queue, so drawings and solid objects can overlap in any order.
    for (const m of [n.material].flat() as THREE.Material[]) m.transparent = true;
    list.push(n);
  });
  return list;
};

export type Scene = Awaited<ReturnType<typeof mountScene>>;

/** Owns every Three.js object on the page. React only calls the returned functions. */
export async function mountScene({ canvas, headline, intro, ids, tags, sfx, still, onHold, onOpen, onHit, onPull, onRelease, onGround }: Options) {
  const phone = window.matchMedia("(max-width: 760px)").matches;
  const font = getComputedStyle(document.body).fontFamily;
  const [vanvan, dugong, handy] = await Promise.all([loadCast("vanvan"), loadCast("dugong"), loadCast("handy"), document.fonts.load(`600 40px ${font}`), document.fonts.load(`500 40px ${font}`)]);

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" });
  renderer.toneMapping = THREE.NoToneMapping;
  renderer.autoClear = false;
  renderer.shadowMap.enabled = true;
  // Asking for the error log makes the browser wait for every shader, one after another.
  renderer.debug.checkShaderErrors = process.env.NODE_ENV !== "production";

  const scene = new THREE.Scene();
  const env = studio(renderer);
  scene.environment = env.soft;
  scene.environmentIntensity = 0.62;
  const sun = new THREE.DirectionalLight("#fff6e6", 2.1);
  sun.position.set(-3, 7, 8);
  sun.castShadow = true;
  sun.shadow.mapSize.setScalar(phone ? 1024 : 2048);
  Object.assign(sun.shadow.camera, { left: -5, right: 5, top: 4, bottom: -4, near: 1, far: 20 });
  sun.shadow.normalBias = 0.012;
  sun.shadow.radius = 3;
  scene.add(sun);
  // Draws a bright line around metal and seats from behind, so they come off the wall.
  const rim = new THREE.DirectionalLight("#fff0c2", 1.5);
  rim.position.set(6, 3, -4);
  scene.add(rim);

  const camera = new THREE.PerspectiveCamera(FOV, 1, 4, 24);
  camera.position.z = CAMERA;

  // The finished picture without glass. Glass reads it back and bends it.
  const picture = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, samples: 4, depthTexture: new THREE.DepthTexture(4, 4) });
  const shared: GlassShared = {
    tScene: { value: picture.texture },
    tDepth: { value: picture.depthTexture },
    tEnv: { value: env.cube.texture },
    res: { value: new THREE.Vector2() },
    reach: { value: 1 / (2 * Math.tan((FOV * Math.PI) / 360)) },
  };
  const copy = new FullScreenQuad(
    new THREE.ShaderMaterial({
      uniforms: { map: shared.tScene },
      depthTest: false,
      depthWrite: false,
      vertexShader: "varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }",
      fragmentShader: "varying vec2 vUv; uniform sampler2D map; void main() { gl_FragColor = vec4(texture2D(map, vUv).rgb, 1.0);\n#include <colorspace_fragment>\n}",
    }),
  );
  const ground = new THREE.Color("#FFD21F");
  // The wall he stands against: painted in the ground colour, lit from the upper left, darker and warmer where the lamp
  // doesn’t reach, with a floor that catches light at his feet. Glass bends all of this too.
  const paper = {
    paint: { value: ground },
    ratio: { value: 1 },
    lamp: { value: new THREE.Vector2(0.34, 0.86) },
    time: { value: 0 },
  };
  const wallpaper = new FullScreenQuad(
    new THREE.ShaderMaterial({
      uniforms: paper,
      depthTest: false,
      depthWrite: false,
      vertexShader: "varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy, 1.0, 1.0); }",
      fragmentShader: /* glsl */ `
        varying vec2 vUv;
        uniform vec3 paint;
        uniform vec2 lamp;
        uniform float ratio, time;
        float speck(vec2 p) { return fract(52.9829189 * fract(dot(p, vec2(0.06711056, 0.00583715)))); }
        void main() {
          vec2 at = vec2(vUv.x * ratio, vUv.y);
          float d = distance(at, vec2(lamp.x * ratio, lamp.y)) / max(ratio, 0.9);
          float pool = 1.0 - smoothstep(0.05, 1.02, d);
          // The backdrop curves into the floor near the bottom and turns its face up to the lamp.
          float curve = smoothstep(0.24, 0.0, vUv.y);
          float light = pool * 0.92 + curve * 0.34;
          // Paint in shadow is deeper, not greyer.
          vec3 shade = pow(paint, vec3(1.8)) * 0.66;
          vec3 lit = mix(paint * 1.03, vec3(1.0, 0.97, 0.86), 0.055 * pool * pool);
          vec3 c = mix(shade, lit, clamp(light, 0.0, 1.0));
          c *= 1.0 + (speck(gl_FragCoord.xy + floor(fract(time) * 24.0) * 17.0) - 0.5) * 0.045;
          gl_FragColor = vec4(c, 1.0);
        }`,
    }),
  );
  const groundTo = ground.clone();
  const mixed = new THREE.Color();

  // ---- the headline, copied glyph by glyph from the page ----
  const wall = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), artMaterial(null));
  wall.position.z = WALL;
  wall.renderOrder = -10;
  wall.frustumCulled = false;
  wall.material.depthWrite = false;
  wall.visible = false;
  scene.add(wall);
  const wallShow = new Spring(1, 1, 60, 15);
  function letter() {
    const stage = canvas.getBoundingClientRect();
    const box = headline.getBoundingClientRect();
    if (!box.width || !stage.width) return;
    const dpr = Math.min(window.devicePixelRatio, 2);
    const pad = 24;
    const sheet = document.createElement("canvas");
    sheet.width = Math.ceil((box.width + pad * 2) * dpr);
    sheet.height = Math.ceil((box.height + pad * 2) * dpr);
    const c = sheet.getContext("2d")!;
    const style = getComputedStyle(headline);
    c.scale(dpr, dpr);
    c.font = `${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
    c.textBaseline = "alphabetic";
    c.fillStyle = "#141414";
    const m = c.measureText("H");
    const range = document.createRange();
    const walk = document.createTreeWalker(headline, NodeFilter.SHOW_TEXT);
    for (let node = walk.nextNode(); node; node = walk.nextNode()) {
      const text = node.textContent ?? "";
      for (let i = 0; i < text.length; i++) {
        if (!text[i]!.trim()) continue;
        range.setStart(node, i);
        range.setEnd(node, i + 1);
        const r = range.getBoundingClientRect();
        const baseline = r.top + (r.height - (m.fontBoundingBoxAscent + m.fontBoundingBoxDescent)) / 2 + m.fontBoundingBoxAscent;
        c.fillText(text[i]!, r.left - box.left + pad, baseline - box.top + pad);
      }
    }
    wall.material.uniforms.map!.value?.dispose();
    wall.material.uniforms.map!.value = canvasTexture(sheet);
    const k = ((CAMERA - WALL) / CAMERA) * (view.h / stage.height);
    wall.scale.set((box.width + pad * 2) * k, (box.height + pad * 2) * k, 1);
    wall.position.x = (box.left + box.width / 2 - stage.left - stage.width / 2) * k;
    wall.position.y = (stage.top + stage.height / 2 - box.top - box.height / 2) * k;
    wall.visible = true;
  }

  // ---- Evans, in the layers he was drawn in ----
  const figure = new Figure(vanvan, NECK);
  const evans = figure.root;
  const back = new THREE.Group();
  const torso = new THREE.Group();
  const head = new THREE.Group();
  const arm = { L: new THREE.Group(), R: new THREE.Group() };
  const neck = new THREE.Group();
  const shoulder = { L: [202, 209], R: [310, 209] } as const;
  evans.add(back, torso, arm.L, arm.R, neck, head);
  figure.shadow(back, ["hairBack", "body", "armL", "armR"], -46, 9);
  figure.add(back, { hairBack: -15 });
  figure.add(torso, { body: -9 });
  figure.add(arm.L, { armL: 0 }, shoulder.L);
  figure.add(arm.R, { armR: 0 }, shoulder.R);
  figure.add(neck, { neck: -7 });
  figure.add(head, { ears: -5, face: 0 });
  figure.eye(head, "L", 3, "#EF9D75");
  figure.eye(head, "R", 3, "#EF9D75");
  figure.add(head, { lashL: 3.5, lashR: 3.5, arcL: 3.5, arcR: 3.5 });
  figure.add(head, { glasses: 9 }, [256, 127]);
  figure.add(head, { browL: 10 }, [231, 103]);
  figure.add(head, { browR: 10 }, [282, 103]);
  figure.add(head, { nose: 9, smile: 4, happy: 4, wow: 4, oops: 4, hmm: 4, hairFront: 13 });
  const p = figure.parts;
  const seat = (name: string, x: number, y: number) => {
    const at = figure.at(x, y);
    p[name]!.position.x = at.x;
    p[name]!.position.y = at.y;
    return at.y;
  };
  seat("glasses", 256, 127);
  const browY = [seat("browL", 231, 103), seat("browR", 282, 103)];
  const lashY = p.lashL!.position.y;
  back.children[0]!.position.set(3, -9, -46);
  for (const side of ["L", "R"] as const) arm[side].position.copy(figure.at(shoulder[side][0], shoulder[side][1], -8));
  head.rotation.order = back.rotation.order = "YXZ";
  scene.add(evans);
  const evansMeshes = drawables(evans);

  const me = {
    x: new Spring(0, 0, 90, 13),
    y: new Spring(-7, 0, 70, 12),
    size: new Spring(1, 1, 90, 16),
    lean: new Spring(0, 0, 80, 14),
    yaw: new Spring(0, 0, 70, 13),
    pitch: new Spring(0, 0, 70, 13),
    roll: new Spring(0, 0, 90, 8),
    nudgeX: new Spring(0, 0, 130, 11),
    nudgeY: new Spring(0, 0, 130, 11),
    squash: new Spring(0, 0, 260, 13),
    eyeX: new Spring(0, 0, 260, 26),
    eyeY: new Spring(0, 0, 260, 26),
    lid: new Spring(0, 0, 900, 56),
    brow: new Spring(0, 0, 200, 18),
    rims: new Spring(0, 0, 60, 7),
    slip: new Spring(0, 0, 70, 9),
    armL: new Spring(0, 0, 80, 12),
    armR: new Spring(0, 0, 80, 12),
  };

  // ---- the things in his head ----
  const things = build({ glass: (look) => glassMaterial(shared, look), depth: shared.tDepth, font, still, casts: { dugong, handy } });
  const blobMaterial = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    depthFunc: THREE.AlwaysDepth,
    uniforms: { power: { value: 0.2 } },
    vertexShader: "varying vec2 q; void main() { q = uv * 2.0 - 1.0; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
    fragmentShader: "varying vec2 q; uniform float power; void main() { float d = length(max(abs(q) - 0.18, 0.0)) / 0.82; float a = power * pow(max(0.0, 1.0 - d), 1.8); gl_FragColor = vec4(0.1, 0.06, 0.0, a); }",
  });
  const bodies: Body[] = ids.map((id, i) => {
    const thing = things[id]!;
    scene.add(thing.root);
    thing.root.rotation.order = "YXZ";
    const blob = new THREE.Mesh(new THREE.PlaneGeometry(thing.shadow[0] * 1.5, thing.shadow[1] * 1.6), blobMaterial);
    blob.frustumCulled = false;
    scene.add(blob);
    return {
      id,
      thing,
      meshes: drawables(thing.root),
      blob,
      pos: new THREE.Vector3(0, -1, -0.5),
      vel: new THREE.Vector3(),
      rot: new THREE.Vector3(0, thing.flat ? 0 : (i % 2 ? 1 : -1) * 3, 0),
      spin: new THREE.Vector3(),
      size: new Spring(0, 1, 110, 13),
      radius: Math.max(...thing.shadow) / 2,
      trim: (1.24 / Math.max(...thing.shadow)) ** 0.85,
      state: "home",
      since: 0,
      born: 0.5 + i * 0.08,
      poke: -9,
      hits: 0,
      gone: -9,
    };
  });

  // ---- layout, in world units on the z = 0 plane ----
  const view = { w: 1, h: 1, px: 1, wide: true, W: 1, H: 1 };
  const place = { text: 1, u: 0.013, hx: 0, hy: 0, rx: 3, rz: 2, front: -1, back: 1, size: 1 };
  /** Everything drawn from vectors, at the size it has now. */
  let drawn: Promise<unknown> = Promise.resolve();
  function layout() {
    const box = canvas.parentElement!.getBoundingClientRect();
    if (!box.width || !box.height) return;
    view.W = box.width;
    view.H = box.height;
    const dpr = Math.min(window.devicePixelRatio, phone ? 2.25 : 2);
    renderer.setPixelRatio(dpr);
    renderer.setSize(view.W, view.H, false);
    renderer.getDrawingBufferSize(shared.res.value);
    picture.setSize(shared.res.value.x, shared.res.value.y);
    camera.aspect = view.W / view.H;
    camera.updateProjectionMatrix();
    view.h = 2 * CAMERA * Math.tan((FOV * Math.PI) / 360);
    view.w = view.h * camera.aspect;
    view.px = view.H / view.h;
    view.wide = camera.aspect > 0.9;
    // He stands so that his hair just reaches the bottom of the headline.
    const stage = canvas.getBoundingClientRect();
    const line = (view.wide ? headline : intro).getBoundingClientRect();
    const under = clamp((line.bottom - stage.top) / view.H, 0.12, 0.5);
    place.text = view.h * (0.5 - under);
    if (view.wide) {
      const top = view.h * (0.5 - under) - 0.02;
      const u = clamp((top + view.h / 2) / 318, 0.0095, view.w / 560);
      Object.assign(place, { u, hx: 0, hy: top - 149 * u, rx: Math.min(view.w * 0.355, 3.8), rz: 2.2, front: -0.55, back: 1.95, size: clamp(view.w / 11.5, 0.62, 0.92) });
    } else {
      const top = view.h * (0.5 - under) - 0.3;
      const u = clamp((top + view.h / 2) / 318, 0.008, (view.w * 0.66) / 136);
      Object.assign(place, { u, hx: 0, hy: top - 149 * u, rx: view.w * 0.365, rz: 1.7, front: -61 * u, back: 134 * u, size: clamp(view.w * 0.2, 0.44, 0.8) });
    }
    measure();
    drawn = Promise.all([figure.draw(Math.min(place.u * view.px * dpr * 1.15, 6)), ...bodies.map((b) => b.thing.draw?.(place.size * (view.wide ? 1.7 : 1.9) * view.px * dpr))]);
    letter();
  }

  // ---- state ----
  let mode: Mode = "orbit";
  let focus: number | null = null;
  let openedAt = -9;
  let passing = 1;
  let held: number | null = null;
  let hover: number | null = null;
  let throws = 0;
  let phase = 0.35;
  /** They come out of his head with a swing, then slow down to a drift. A flick turns the drift around. */
  let phaseV = still ? 0 : 1.5;
  let drift = 0.14;
  /** How far the open object is pulled aside, in world units. */
  let slide = 0;
  let now = 0;
  let dizzy = -9;
  let ouch = -9;
  let dodge = { until: -9, side: 1 };
  let nextBlink = 2;
  let glance = { index: 0, until: 0 };
  const pointer = { x: 0, y: 0, moved: -9, inside: false };
  const turn = { x: 0, y: 0, vy: 0 };
  const target = new THREE.Vector3();
  const headAt = new THREE.Vector3();
  const look = new THREE.Vector3();
  const tmp = new THREE.Vector3();

  /** Even spacing along the path as it is seen, so nothing bunches up at the sides. */
  const even = new Float32Array(257);
  function measure() {
    const half = (place.back - place.front) / 2;
    for (let k = 1; k <= 256; k++) {
      const a = ((k - 0.5) / 256) * TAU;
      even[k] = even[k - 1]! + Math.hypot(Math.cos(a) * place.rx, Math.sin(a) * half, 0.35 * Math.sin(a) * place.rz);
    }
  }
  /** Phones need the whole screen for the tidy grid, so the headline steps aside. */
  const headlineShown = () => (focus !== null || (mode === "tidy" && !view.wide) ? 0 : 1);
  function angle(i: number) {
    const f = (((i / bodies.length + phase / TAU) % 1) + 1) % 1;
    const goal = f * even[256]!;
    let lo = 0;
    let hi = 256;
    while (hi - lo > 1) {
      const m = (lo + hi) >> 1;
      if (even[m]! < goal) lo = m;
      else hi = m;
    }
    return ((lo + (goal - even[lo]!) / (even[hi]! - even[lo]!)) / 256) * TAU;
  }

  /** The tidy grid. Every row keeps room for its label, whatever the height of the phone. */
  function shelf() {
    const px = (n: number) => n / view.px;
    const rows = view.wide ? 2 : 4;
    const top = view.wide ? place.text - px(14) : view.h / 2 - px(72);
    const row = (top + view.h / 2 - px(view.wide ? 150 : 6)) / rows;
    return { top, row, tall: row - px(view.wide ? 58 : 52) };
  }

  /** Where a body wants to be right now. Returns its size. */
  function home(i: number, out: THREE.Vector3) {
    const { wide, w, h } = view;
    if (focus !== null) {
      if (i === focus) {
        const z = wide ? 2.2 : 1.8;
        const k = (CAMERA - z) / CAMERA;
        const span = wide ? Math.min(h * 0.51, w * 0.36) : Math.min(w * 0.64, h * 0.36);
        // On phones it hangs right under the top bar, clear of the text below.
        if (wide) out.set((slide - w * 0.245) * k, h * 0.105 * k, z);
        else out.set((slide - w * 0.05) * k, (h / 2 - 66 / view.px - span / 2) * k, z);
        return (span * k) / (bodies[i]!.radius * 2 * (bodies[i]!.thing.reach ?? 1));
      }
      const a = angle(i);
      out.set(Math.sin(a) * w * 1.1, Math.cos(a) * h * 0.95, -2);
      return place.size * 0.7;
    }
    if (mode === "tidy") {
      const cols = wide ? 4 : 2;
      const cw = wide ? Math.min(w * 0.215, 2.2) : w * 0.45;
      const grid = shelf();
      const k = (CAMERA - 0.6) / CAMERA;
      out.set((i % cols - (cols - 1) / 2) * cw * k, (grid.top - Math.floor(i / cols) * grid.row - grid.tall / 2) * k, 0.6);
      const [bw, bh] = bodies[i]!.thing.shadow;
      return Math.min(grid.tall / bh, (cw * (wide ? 0.72 : 0.78)) / bw) * k;
    }
    const a = angle(i);
    const c = Math.cos(a);
    const mid = (place.front + place.back) / 2;
    const half = (place.back - place.front) / 2;
    out.set(place.hx + Math.sin(a) * place.rx, place.hy + mid - c * half + Math.sin(now * 0.9 + i * 1.7) * 0.05, c * place.rz);
    return place.size * bodies[i]!.trim;
  }

  // ---- pointer ----
  const at = (e: PointerEvent, z: number, out: THREE.Vector3) => {
    const box = canvas.getBoundingClientRect();
    const k = (CAMERA - z) / CAMERA;
    return out.set(((e.clientX - box.left) / box.width - 0.5) * view.w * k, (0.5 - (e.clientY - box.top) / box.height) * view.h * k, z);
  };
  /** Forgiving hit test: the nearest object whose circle is under the finger. */
  function pick(e: PointerEvent): number | null {
    const box = canvas.getBoundingClientRect();
    const x = e.clientX - box.left;
    const y = e.clientY - box.top;
    let best: number | null = null;
    let depth = -Infinity;
    bodies.forEach((b, i) => {
      if (focus !== null && i !== focus) return;
      const k = CAMERA / (CAMERA - b.pos.z);
      const sx = view.W / 2 + b.pos.x * k * view.px;
      const sy = view.H / 2 - b.pos.y * k * view.px;
      const r = Math.max(b.size.x * b.radius * (e.pointerType === "mouse" ? 1.05 : 0.95) * k * view.px, 24);
      if (Math.hypot(x - sx, y - sy) > r) return;
      const hidden = b.pos.z < 0 && Math.hypot((b.pos.x - headAt.x) / 66, (b.pos.y - headAt.y) / 78) < place.u;
      if (!hidden && b.pos.z > depth) {
        depth = b.pos.z;
        best = i;
      }
    });
    return best;
  }
  const onFace = (e: PointerEvent) => {
    at(e, 0, tmp);
    return Math.hypot((tmp.x - headAt.x) / 66, (tmp.y - headAt.y) / 78) < place.u * me.size.x;
  };

  type Drag = { id: number; index: number | null; face: boolean; sx: number; sy: number; lx: number; ly: number; flick: Flick; vx: number; vy: number; moved: boolean; start: number; sure: boolean; went: boolean };
  let drag: Drag | null = null;
  /** A finger that rests on an object this long wants the object. A quicker one going up or down wants the page. */
  const REST = 0.24;
  let since = 0;
  const grab = () => {
    if (!drag || drag.sure) return;
    drag.sure = true;
    if (drag.index === null || focus !== null) return;
    const b = bodies[drag.index]!;
    b.state = "held";
    b.since = now;
    held = drag.index;
    sfx.grab();
    onHold(drag.index);
  };

  const track = (e: PointerEvent) => {
    at(e, 2.2, look);
    pointer.x = look.x;
    pointer.y = look.y;
    pointer.moved = now;
    pointer.inside = true;
  };
  const down = (e: PointerEvent) => {
    if (drag || (e.pointerType === "mouse" && e.button !== 0)) return;
    const index = pick(e);
    track(e);
    drag = { id: e.pointerId, index, face: index === null && onFace(e), sx: e.clientX, sy: e.clientY, lx: e.clientX, ly: e.clientY, flick: new Flick(), vx: 0, vy: 0, moved: false, start: e.timeStamp, sure: index === null, went: false };
    since = 0;
    drag.flick.add(e);
    // A finger on the ring stops it, like a finger on a scrolling page.
    if (index === null && !drag.face) phaseV = 0;
    canvas.setPointerCapture(e.pointerId);
    if (e.pointerType !== "touch") grab();
    canvas.style.cursor = "grabbing";
  };
  const move = (e: PointerEvent) => {
    track(e);
    if (!drag) {
      if (e.pointerType === "mouse") {
        hover = pick(e);
        canvas.style.cursor = hover !== null ? "grab" : onFace(e) ? "pointer" : "";
      }
      return;
    }
    if (e.pointerId !== drag.id) return;
    const dx = e.clientX - drag.lx;
    const dy = e.clientY - drag.ly;
    drag.flick.add(e);
    const v = drag.flick.speed(e.timeStamp);
    Object.assign(drag, { lx: e.clientX, ly: e.clientY, vx: v.x / view.px, vy: -v.y / view.px });
    if (Math.hypot(e.clientX - drag.sx, e.clientY - drag.sy) > 8) drag.moved = true;
    if (!drag.sure) return;
    if (focus !== null) {
      if (drag.index === null) {
        if (drag.moved) onPull(e.clientX - drag.sx);
        return;
      }
      const most = bodies[focus]!.thing.flat ? 0.6 : Infinity;
      turn.vy = 0;
      turn.y = clamp(turn.y + dx * SPIN, -most, most);
      turn.x = clamp(turn.x + dy * 0.007, -0.9, 0.9);
    } else if (drag.index === null && mode === "orbit" && !drag.face) phase += (dx / view.px / place.rx) * 0.9;
  };
  const up = (e: PointerEvent) => {
    if (!drag || e.pointerId !== drag.id) return;
    const d = drag;
    drag = null;
    canvas.style.cursor = "";
    const tapped = !d.moved && e.timeStamp - d.start < 450 && e.type === "pointerup";
    // When the browser takes the finger over to scroll, nothing was thrown.
    const v = e.type === "pointerup" ? d.flick.speed(e.timeStamp) : { x: 0, y: 0 };
    d.vx = v.x / view.px;
    d.vy = -v.y / view.px;
    if (focus !== null) {
      if (d.index === null) {
        if (d.moved) onRelease(v.x);
        return;
      }
      if (tapped) bodies[focus]!.poke = now;
      // It spins on, and comes to rest facing the visitor.
      const fling = clamp(v.x * SPIN, -18, 18);
      const rest = bodies[focus]!.thing.flat ? 0 : Math.round((turn.y + fling / SLOW) / TAU) * TAU;
      turn.vy = (rest - turn.y) * SLOW;
      return;
    }
    if (!d.sure && !tapped) return;
    if (d.index === null) {
      if (d.moved && !d.face && mode === "orbit" && e.type === "pointerup") {
        phaseV = clamp((d.vx / place.rx) * 0.9, -9, 9);
        if (Math.abs(phaseV) > 0.4) drift = Math.sign(phaseV) * 0.14;
      }
      if (tapped && d.face) boop();
      else if (d.face && d.moved) sfx.drop();
      return;
    }
    const b = bodies[d.index]!;
    held = null;
    onHold(null);
    if (tapped) {
      b.state = "home";
      onOpen(d.index);
      return;
    }
    const speed = Math.hypot(d.vx, d.vy);
    const cap = Math.min(1, 15 / Math.max(speed, 0.01));
    b.vel.set(d.vx * cap, d.vy * cap, 0);
    b.since = now;
    b.hits = 0;
    if (speed < 1.2 || mode === "tidy") {
      b.state = "home";
      sfx.drop();
      return;
    }
    b.state = "thrown";
    b.spin.set(b.thing.flat ? 0 : -d.vy * 0.5, b.thing.flat ? 0 : d.vx * 0.6, -d.vx * 0.45);
    sfx.throw();
    throws++;
    // Aimed at him, and not the first one: sometimes he sees it coming.
    const tx = headAt.x - b.pos.x;
    const ty = headAt.y - b.pos.y;
    const aim = (tx * b.vel.x + ty * b.vel.y) / (Math.hypot(tx, ty) * Math.max(b.vel.length(), 0.01));
    if (throws > 1 && aim > 0.8 && Math.random() < 0.34) dodge = { until: now + 0.75, side: b.vel.x > 0 ? 1 : -1 };
  };
  const leave = () => {
    if (!drag) hover = null;
    pointer.inside = false;
  };
  const letGo = () => {
    if (held !== null) {
      bodies[held]!.state = "home";
      held = null;
      onHold(null);
    }
    drag = null;
    canvas.style.cursor = "";
  };
  /**
   * A vertical swipe always scrolls, wherever it starts. Going sideways, or resting on an object first, takes the
   * object, and from then on the page keeps still. On his face a sideways pull still stretches him.
   */
  const hold = (e: TouchEvent) => {
    if (drag?.index == null) return;
    if (!drag.went) {
      const { clientX, clientY } = e.touches[0]!;
      const [dx, dy] = [Math.abs(clientX - drag.sx), Math.abs(clientY - drag.sy)];
      if (dx + dy < 3) return;
      drag.went = true;
      // The finger’s own clock decides. On a phone that is busy, the object may already be in hand by mistake.
      if (dy >= dx && e.timeStamp - drag.start < REST * 1000 + 40) return letGo();
      grab();
    }
    if (e.cancelable) e.preventDefault();
  };
  canvas.addEventListener("pointerdown", down);
  canvas.addEventListener("pointermove", move);
  canvas.addEventListener("pointerup", up);
  canvas.addEventListener("pointercancel", up);
  canvas.addEventListener("pointerleave", leave);
  canvas.addEventListener("touchmove", hold, { passive: false });

  function boop() {
    me.squash.v -= 2.4;
    me.brow.v += 60;
    ouch = now - 0.55;
    nextBlink = now + 0.13;
    sfx.drop();
  }

  // ---- physics ----
  function collide(b: Body) {
    if (now < dodge.until) return;
    const r = b.size.x * b.radius * 0.72;
    const rx = 66 * place.u + r;
    const ry = 78 * place.u + r;
    const n = tmp.set((b.pos.x - headAt.x) / rx, (b.pos.y - headAt.y) / ry, 0);
    const d = n.length();
    if (d >= 1 || d < 1e-4) return;
    n.set(n.x / rx, n.y / ry, 0).normalize();
    b.pos.addScaledVector(n, (1 - d) * Math.min(rx, ry));
    const into = b.vel.dot(n);
    if (into >= 0) return;
    const power = Math.min(1, -into / 11);
    b.vel.addScaledVector(n, -(1.62 * into));
    b.vel.y += 1.4 * power;
    b.spin.set(b.thing.flat ? 0 : b.spin.x * -0.6 + n.y * 5, b.thing.flat ? 0 : b.spin.y * -0.6, b.spin.z + n.x * 7);
    if (power < 0.12) return;
    me.nudgeX.v -= n.x * (2 + 6 * power);
    me.nudgeY.v -= n.y * (2 + 5 * power);
    me.roll.v += n.x * (2 + 5 * power);
    me.yaw.v -= n.x * 6 * power;
    me.pitch.v += n.y * 5 * power;
    me.squash.v -= 3.4 * power;
    me.rims.to = (n.x > 0 ? 1 : -1) * (0.16 + 0.14 * power);
    me.rims.v += n.x * 4;
    me.slip.to = -(4 + 9 * power);
    me.armL.v -= 5 * power;
    me.armR.v += 5 * power;
    ouch = now;
    if (power > 0.45) dizzy = now;
    if (b.hits++ === 0) {
      sfx.bonk(power);
      navigator.vibrate?.(12);
      onHit();
    }
  }

  function ease(b: Body, x: number, y: number, z: number, k: number, c: number, dt: number) {
    b.spin.x += ((x - b.rot.x) * k - b.spin.x * c) * dt;
    b.spin.y += ((y - b.rot.y) * k - b.spin.y * c) * dt;
    b.spin.z += ((z - b.rot.z) * k - b.spin.z * c) * dt;
    b.rot.addScaledVector(b.spin, dt);
  }

  function stepBody(b: Body, i: number, dt: number) {
    if (now < b.born) {
      b.pos.set(headAt.x, headAt.y + 0.2, -0.4);
      return;
    }
    if (now - b.gone < LEAVE) {
      b.pos.x -= passing * view.w * 2.6 * dt;
      b.size.x *= Math.exp(-dt * 16);
      return;
    }
    const size = home(i, target);
    b.size.to = b.state === "held" ? size * 1.14 : i === hover && focus === null ? size * 1.1 : size;
    b.size.step(dt);

    if (b.state === "held") {
      const z = 1.9;
      const k = (CAMERA - z) / (CAMERA - 2.2);
      // Follow the finger one to one; only the depth eases in.
      b.pos.x = pointer.x * k;
      b.pos.y = pointer.y * k;
      b.pos.z += (z - b.pos.z) * Math.min(1, dt * 16);
      b.vel.set(0, 0, 0);
      const vx = drag?.vx ?? 0;
      const vy = drag?.vy ?? 0;
      ease(b, clamp(-vy * 0.05, -0.5, 0.5), clamp(vx * 0.07, -0.7, 0.7), clamp(-vx * 0.05, -0.5, 0.5), 160, 18, dt);
      return;
    }
    if (b.state === "thrown") {
      b.vel.z += ((0.9 - b.pos.z) * 60 - b.vel.z * 13) * dt;
      b.vel.y -= 3.4 * dt;
      b.pos.addScaledVector(b.vel, dt);
      b.rot.addScaledVector(b.spin, dt);
      b.spin.multiplyScalar(1 - 0.7 * dt);
      const k = (CAMERA - b.pos.z) / CAMERA;
      const ex = (view.w / 2) * k - b.size.x * b.radius * 0.7;
      const ey = (view.h / 2) * k - b.size.x * b.radius * 0.7;
      if (Math.abs(b.pos.x) > ex) {
        b.pos.x = Math.sign(b.pos.x) * ex;
        b.vel.x *= -0.62;
      }
      if (Math.abs(b.pos.y) > ey) {
        b.pos.y = Math.sign(b.pos.y) * ey;
        b.vel.y *= -0.62;
      }
      collide(b);
      if (now - b.since > 1.5) {
        b.state = "home";
        b.since = now;
        b.rot.set(wrap(b.rot.x), wrap(b.rot.y), wrap(b.rot.z));
      }
      return;
    }
    // Home: a spring that wakes up gently after a throw.
    const wake = smooth(clamp((now - Math.max(b.since, b.born)) / 0.9, 0.12, 1));
    const k = (focus === null ? 46 : 84) * wake;
    const c = lerp(3.2, focus === null ? 10.5 : 15, wake);
    b.vel.x += ((target.x - b.pos.x) * k - b.vel.x * c) * dt;
    b.vel.y += ((target.y - b.pos.y) * k - b.vel.y * c) * dt;
    b.vel.z += ((target.z - b.pos.z) * k - b.vel.z * c) * dt;
    b.pos.addScaledVector(b.vel, dt);
    const sway = still ? 0 : 1;
    if (i === focus) ease(b, turn.x + 0.05, turn.y + Math.sin(now * 0.8) * 0.26 * sway, 0, 90, 13, dt);
    else ease(b, (0.08 + Math.sin(now * 0.7 + i) * 0.08) * sway, Math.sin(now * 0.5 + i * 2.1) * 0.36 * sway, Math.sin(now * 0.6 + i * 1.3) * 0.09 * sway, 40, 8, dt);
  }

  // ---- Evans reacts ----
  let mouth = "smile";
  let grin = false;
  function stepEvans(dt: number) {
    const { wide, w, h } = view;
    const { u } = place;
    if (focus !== null) {
      // He slides off and peeks at whatever is open.
      me.x.to = wide ? -w * 0.2 : w * 0.5 + 0.1;
      me.y.to = wide ? -h * 0.5 - 6 * u : h * 0.03;
      me.lean.to = wide ? 0 : 0.36;
      me.size.to = wide ? 0.86 : 0.6;
    } else if (mode === "tidy") {
      me.x.to = 0;
      me.y.to = -h * 0.5 - (wide ? 62 : 200) * u;
      me.lean.to = 0;
      me.size.to = wide ? 0.84 : 0.8;
    } else {
      me.x.to = place.hx;
      me.y.to = place.hy;
      me.lean.to = 0;
      me.size.to = 1;
    }
    const away = now < dodge.until;
    const pulled = drag?.face && drag.moved ? drag : null;
    const give = (d: number) => Math.tanh(d / (90 * u)) * 46 * u;
    me.nudgeX.to = pulled ? give((pulled.lx - pulled.sx) / view.px) : away ? dodge.side * 34 * u : 0;
    me.nudgeY.to = pulled ? give((pulled.sy - pulled.ly) / view.px) : away ? -62 * u : 0;
    me.roll.to = pulled ? -me.nudgeX.to / (260 * u) : 0;

    // What he is looking at.
    let who: THREE.Vector3 | null = null;
    const flying = bodies.find((b) => b.state === "thrown");
    if (held !== null) who = bodies[held]!.pos;
    else if (flying) who = flying.pos;
    else if (focus !== null) who = bodies[focus]!.pos;
    else if (pointer.inside && now - pointer.moved < 2.2) who = look.set(pointer.x, pointer.y, 2.6);
    else if (now > 2.4) {
      // “Look elsewhere”: left alone, he follows whatever drifts past.
      if (now > glance.until) glance = { index: (glance.index + 3) % bodies.length, until: now + 1.6 + Math.random() * 1.8 };
      const b = bodies[glance.index]!;
      if (b.pos.z > -0.9) who = b.pos;
    }
    let yaw = 0;
    let pitch = 0;
    if (who) {
      const reach = Math.max(1.4, who.z + 1.8);
      yaw = clamp(Math.atan2(who.x - headAt.x, reach), -1.15, 1.15);
      pitch = clamp(Math.atan2(who.y - headAt.y, reach), -0.9, 0.9);
    }
    // Sheets of paper can turn about twenty-five degrees before the trick shows.
    me.yaw.to = yaw * 0.38;
    me.pitch.to = pitch * 0.3;
    if (now - dizzy < 1.15) {
      me.eyeX.to = Math.cos(now * 15) * 0.8;
      me.eyeY.to = Math.sin(now * 15) * 0.8;
    } else {
      me.eyeX.to = clamp(yaw * 1.5, -1, 1);
      me.eyeY.to = clamp(pitch * 1.5, -1, 1);
    }

    const hurt = now - ouch < 0.24;
    const sore = now - ouch < 1.5;
    if (now > nextBlink) nextBlink = now + 2 + Math.random() * 3.2;
    const blink = nextBlink - now < 0.13;
    me.lid.to = hurt || away || blink ? 1 : 0;
    const near = held !== null && Math.hypot(bodies[held]!.pos.x - headAt.x, bodies[held]!.pos.y - headAt.y) < 150 * u;
    const alarmed = near || flying !== undefined || pulled !== null;
    me.brow.to = sore ? 5 : alarmed ? 7 : focus !== null ? 3 : 0;
    const hello = now > 1.1 && now < 2.7 && !still;
    const poked = focus === null ? 9 : now - bodies[focus]!.poke;
    grin = poked > 0.1 && poked < 1.3 && !sore;
    mouth = sore ? "oops" : alarmed ? "wow" : hello || focus !== null || hover !== null || mode === "tidy" ? "happy" : throws > 4 ? "hmm" : "smile";
    // Arms: a wave at the start, half up when something comes at him.
    me.armR.to = hello ? 2.55 + Math.sin(now * 11) * 0.26 : alarmed || away ? 0.5 : 0;
    me.armL.to = alarmed || away ? -0.5 : 0;
    if (now - ouch > 1.7) {
      me.rims.to = 0;
      me.slip.to = 0;
    }
    for (const spring of Object.values(me)) spring.step(dt);
    const s = u * me.size.x;
    headAt.set(me.x.x + me.nudgeX.x - Math.sin(me.lean.x) * 66 * s, me.y.x + me.nudgeY.x + Math.cos(me.lean.x) * 66 * s, 0);
  }

  function pose() {
    const s = place.u * me.size.x;
    evans.position.set(me.x.x, me.y.x, 0);
    evans.scale.setScalar(s);
    evans.rotation.z = me.lean.x;
    const breathe = still ? 0 : Math.sin(now * 1.6) * 0.9;
    const nx = me.nudgeX.x / s;
    const ny = me.nudgeY.x / s;
    head.position.set(nx, ny + breathe, 0);
    head.rotation.set(-me.pitch.x, me.yaw.x, me.roll.x);
    head.scale.set(1 - me.squash.x * 0.5, 1 + me.squash.x, 1);
    back.position.copy(head.position);
    back.rotation.copy(head.rotation);
    back.scale.copy(head.scale);
    // The shadow stays on the wall while the head moves.
    back.children[0]!.rotation.set(me.pitch.x, -me.yaw.x, -me.roll.x);
    const tx = nx * 0.22;
    const ty = ny * 0.24 + breathe * 0.4;
    torso.position.set(tx, ty, 0);
    torso.rotation.y = me.yaw.x * 0.3;
    neck.position.set(nx * 0.55, ny * 0.6 + breathe * 0.7, 0);
    for (const side of ["L", "R"] as const) {
      const home = figure.at(shoulder[side][0], shoulder[side][1]);
      arm[side].position.set(home.x + tx, home.y + ty, side === "R" && me.armR.x > 1 ? -8.5 : -8);
      arm[side].rotation.z = side === "L" ? me.armL.x : me.armR.x;
    }

    figure.look(me.eyeX.x * 7.2, me.eyeY.x * 3.4);
    const lid = clamp(me.lid.x, 0, 1);
    for (const side of ["L", "R"] as const) {
      p[`eye${side}`]!.visible = !grin;
      p[`eye${side}`]!.material.uniforms.lid!.value = lid;
      p[`lash${side}`]!.visible = !grin;
      p[`lash${side}`]!.position.y = lashY - lid * 13;
      p[`arc${side}`]!.visible = grin;
    }
    p.browL!.position.y = browY[0]! + me.brow.x;
    p.browR!.position.y = browY[1]! + me.brow.x;
    p.browL!.rotation.z = me.brow.x * 0.02;
    p.browR!.rotation.z = -me.brow.x * 0.02;
    p.glasses!.rotation.z = me.rims.x;
    p.glasses!.position.y = figure.at(256, 127).y + me.slip.x;
    for (const name of ["smile", "happy", "wow", "oops", "hmm"]) p[name]!.visible = name === mouth;

    // Paint from back to front.
    const queue = [...bodies.map((b) => ({ z: b.pos.z, b: b as Body | null })), { z: 0, b: null as Body | null }].sort((a, b) => a.z - b.z);
    queue.forEach(({ b }, rank) => {
      const base = (rank + 1) * 60;
      if (b) b.blob.renderOrder = base - 1;
      (b ? b.meshes : evansMeshes).forEach((m, k) => (m.renderOrder = base + k));
    });
    bodies.forEach((b, i) => {
      const { root } = b.thing;
      const size = Math.max(0.0001, b.size.x);
      // While one object is open, nothing else may be on screen: the words next to it are about this one.
      b.blob.visible = root.visible = focus === null || i === focus || now - b.gone < LEAVE || now - openedAt < 0.5;
      root.position.copy(b.pos);
      root.rotation.set(b.rot.x, b.rot.y, b.rot.z);
      root.scale.setScalar(size);
      const since = now - b.poke;
      const near = clamp((b.pos.z + 2.5) / 5, 0, 1);
      b.blob.position.set(b.pos.x + 0.05, b.pos.y - size * (0.1 + 0.16 * near), b.pos.z - 0.25);
      b.blob.scale.set(size * (0.6 + 0.4 * Math.abs(Math.cos(b.rot.y))), size, 1);
      b.blob.rotation.z = b.rot.z;
      const who = i === focus || i === held ? headAt : look.set(pointer.x, pointer.y, 0);
      const seen = i === focus || i === held || pointer.inside;
      b.thing.act({
        t: still ? 0.5 : now,
        awake: i === focus || i === held || i === hover,
        held: i === held || b.state === "thrown",
        burst: since > 0 && since < 1.6 ? Math.sin((Math.PI * since) / 1.6) : 0,
        look: seen ? { x: clamp((who.x - b.pos.x) / 2, -1, 1), y: clamp((who.y - b.pos.y) / 2, -1, 1) } : { x: Math.sin(now * 0.7 + i), y: 0 },
      });
    });
  }

  function label() {
    let front = 0;
    bodies.forEach((_, i) => {
      if (Math.cos(angle(i)) > Math.cos(angle(front))) front = i;
    });
    bodies.forEach((b, i) => {
      const tag = tags[i]!;
      const k = CAMERA / (CAMERA - b.pos.z);
      const x = view.W / 2 + b.pos.x * k * view.px;
      const grid = shelf();
      const settled = mode === "tidy" && i !== held;
      // In the grid all labels of a row share one line.
      const y = settled ? view.H / 2 - (grid.top - Math.floor(i / (view.wide ? 4 : 2)) * grid.row - grid.tall) * view.px + 8 : view.H / 2 - (b.pos.y - b.size.x * (b.thing.shadow[1] / 2 + 0.05)) * k * view.px;
      tag.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) translateX(-50%)`;
      const show = focus === null && now > 2.4 && b.state !== "thrown" && (mode === "tidy" || i === held || i === hover || (hover === null && held === null && i === front) || document.activeElement === tag);
      tag.toggleAttribute("data-on", show);
    });
  }

  // ---- loop ----
  let frame = 0;
  let last = 0;
  let left = 0;
  let seen = true;
  function render() {
    renderer.setRenderTarget(picture);
    renderer.setClearColor(ground, 1);
    renderer.clear();
    paper.ratio.value = view.W / view.H;
    paper.time.value = now % 4;
    // The lamp leans a little towards the pointer, so the whole wall answers it.
    paper.lamp.value.set(0.34 + me.yaw.x * 0.05, 0.86);
    wallpaper.render(renderer);
    camera.layers.set(0);
    renderer.render(scene, camera);
    renderer.setRenderTarget(null);
    renderer.clear();
    copy.render(renderer);
    camera.layers.set(GLASS);
    const cast = renderer.shadowMap.autoUpdate;
    renderer.shadowMap.autoUpdate = false;
    renderer.render(scene, camera);
    renderer.shadowMap.autoUpdate = cast;
  }
  function tick(ms: number) {
    // Out of sight it costs nothing at all.
    if (!seen) return void (frame = last = 0);
    frame = requestAnimationFrame(tick);
    if (!last) last = ms;
    left = Math.min(left + (ms - last) / 1000, 0.05);
    const dt = Math.min(0.05, (ms - last) / 1000);
    last = ms;
    if (drag && !drag.sure && (since += dt) > REST) {
      grab();
      navigator.vibrate?.(8);
    }
    while (left >= STEP) {
      left -= STEP;
      now += STEP;
      if (!drag) {
        phase += phaseV * STEP;
        turn.y += turn.vy * STEP;
        turn.vy *= 1 - SLOW * STEP;
        turn.x *= 1 - SLOW * STEP;
      }
      const cruise = !still && mode === "orbit" && focus === null && !drag ? drift : 0;
      phaseV += (cruise - phaseV) * 2 * STEP;
      stepEvans(STEP);
      bodies.forEach((b, i) => stepBody(b, i, STEP));
      wallShow.step(STEP);
    }
    if (!ground.equals(groundTo)) {
      ground.lerp(groundTo, 1 - Math.exp(-dt * 7));
      if (Math.abs(ground.r - groundTo.r) + Math.abs(ground.g - groundTo.g) + Math.abs(ground.b - groundTo.b) < 0.002) ground.copy(groundTo);
      onGround(`#${ground.getHexString()}`);
    }
    wall.material.uniforms.opacity!.value = clamp(wallShow.x, 0, 1);
    pose();
    label();
    render();
  }

  /** Compiles off the main thread, once for the hidden picture and once for the screen. */
  async function warm() {
    const all: THREE.Object3D[] = [new THREE.Mesh(wall.geometry, copy.material as THREE.Material)];
    const inside: THREE.Object3D[] = [];
    scene.traverse((n) => {
      if (n instanceof THREE.Mesh) (n.layers.isEnabled(GLASS) ? all : inside).push(n);
    });
    for (const b of bodies) {
      drawables({ traverse: (f: (n: THREE.Object3D) => void) => b.thing.warm?.forEach(f) } as THREE.Object3D);
      inside.push(...(b.thing.warm ?? []));
    }
    const only = (list: THREE.Object3D[]) => Object.assign(new THREE.Object3D(), { traverse: (f: (n: THREE.Object3D) => void) => list.forEach(f), traverseVisible: () => {} });
    renderer.setRenderTarget(picture);
    const first = renderer.compileAsync(only(inside), camera, scene);
    renderer.setRenderTarget(null);
    await Promise.all([first, renderer.compileAsync(only(all), camera, scene)]);
  }
  layout();
  await drawn;
  await warm();

  if (still) {
    now = 3;
    bodies.forEach((b, i) => {
      b.rot.set(0, 0, 0);
      b.size.x = home(i, b.pos);
    });
  }
  const resize = new ResizeObserver(layout);
  resize.observe(canvas.parentElement!);
  const watch = new IntersectionObserver(([entry]) => {
    seen = entry!.isIntersecting;
    for (const b of bodies) b.thing.rest?.(!seen);
    if (seen) frame ||= requestAnimationFrame(tick);
  });
  watch.observe(canvas);
  // Scrolling away gives the ring a little push.
  let scrolled = window.scrollY;
  const roll = () => {
    const by = window.scrollY - scrolled;
    scrolled = window.scrollY;
    if (seen && !still && mode === "orbit" && focus === null && !drag) phaseV = clamp(phaseV + by * 0.0025 * Math.sign(drift), -3, 3);
  };
  window.addEventListener("scroll", roll, { passive: true });
  frame = requestAnimationFrame(tick);

  return {
    /** While a finger pulls towards the next object, its colour starts to come through. */
    setGround(hex: string, toward = hex, amount = 0) {
      groundTo.set(hex).lerp(mixed.set(toward), amount);
    },
    /** Moves the open object together with its words, in px. */
    slide(px: number) {
      const to = px / view.px;
      const b = focus === null ? null : bodies[focus]!;
      if (b) b.pos.x += (to - slide) * ((CAMERA - (view.wide ? 2.2 : 1.8)) / CAMERA);
      slide = to;
    },
    /** Where the open object is on the page, in px. */
    spot() {
      if (focus === null) return null;
      const { x, y } = look.copy(bodies[focus]!.pos).project(camera);
      const box = canvas.getBoundingClientRect();
      const r = Math.min(box.width, box.height) * 0.17;
      return { x: box.x + ((x + 1) / 2) * box.width - r, y: box.y + ((1 - y) / 2) * box.height - r, w: r * 2, h: r * 2 };
    },
    setMode(next: Mode) {
      mode = next;
      wallShow.to = headlineShown();
      if (!still) bodies.forEach((b, i) => (b.vel.y += 1.5 + (i % 3)));
    },
    /** Call after the headline text changes. */
    setHeadline: layout,
    /** `way` is the direction someone is paging in, 1 for next and -1 for previous. `slide` brings the new one in. */
    open(index: number | null, way = 1) {
      if (index === focus) return;
      const before = focus;
      Object.assign(turn, { x: 0, y: 0, vy: 0 });
      slide = 0;
      if (index !== null) {
        const b = bodies[index]!;
        b.rot.set(wrap(b.rot.x), wrap(b.rot.y), wrap(b.rot.z));
        if (!still && !b.thing.flat) b.spin.y += 9;
        b.poke = still ? -9 : now + 0.45;
        b.gone = -9;
        if (before === null) openedAt = now;
        else {
          openedAt = -9;
          passing = way;
          bodies[before]!.gone = still ? -9 : now;
          focus = index;
          const size = home(index, b.pos);
          b.vel.set(0, 0, 0);
          b.size.x = size * (still ? 1 : 0.8);
          b.size.v = 0;
        }
      } else if (focus !== null) {
        phase = -(focus / bodies.length) * TAU;
      }
      hover = null;
      focus = index;
      wallShow.to = headlineShown();
    },
    /** Bring an object to the front, for keyboard focus. */
    face(index: number) {
      if (mode === "orbit" && focus === null) phase = -(index / bodies.length) * TAU;
    },
    destroy() {
      cancelAnimationFrame(frame);
      resize.disconnect();
      watch.disconnect();
      window.removeEventListener("scroll", roll);
      canvas.removeEventListener("pointerdown", down);
      canvas.removeEventListener("pointermove", move);
      canvas.removeEventListener("pointerup", up);
      canvas.removeEventListener("pointercancel", up);
      canvas.removeEventListener("pointerleave", leave);
      canvas.removeEventListener("touchmove", hold);
      for (const b of bodies) b.thing.destroy?.();
      scene.traverse((n) => {
        if (!(n instanceof THREE.Mesh)) return;
        n.geometry.dispose();
        for (const m of [n.material].flat() as THREE.Material[]) m.dispose();
      });
      picture.dispose();
      wallpaper.dispose();
      env.cube.dispose();
      env.soft.dispose();
      copy.dispose();
      renderer.dispose();
    },
  };
}
