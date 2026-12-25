import * as THREE from "three";
import { slab } from "@/components/head/glass";
import { play } from "@/lib/sound";
import { feels, Spring } from "@/lib/spring";
import { rounded } from "../studio/block";
import letters from "./trip-letters.json";

/**
 * Three city names standing on one floor, at their real distances, under one sun. The camera travels from Palopo to
 * Malang to Depok while the page scrolls, and the sun moves with it. Everything is lit by the same few numbers in
 * `looks`, so the ground, the letters and the sky can never disagree about the time of day.
 */
export type City = { name: string; lat: number; lon: number };
type Options = { root: HTMLElement; canvas: HTMLCanvasElement; cities: City[] };

// ---- the hours ----
const looks = [
  // Palopo: the sun comes out of the sea.
  { t: 0, el: 1.6, az: 13, soft: 0.05, sun: "#ffb27a", power: 1.5, top: "#4a0c35", low: "#f4766a", glow: "#ff9a5e", lit: "#7c1a45", shade: "#3c0826", letter: "#d9607a", fill: 0.42, wet: 1, polish: 1, haze: 0.0105, grain: 0.05 },
  { t: 1, el: 15, az: 26, soft: 0.04, sun: "#ffc79a", power: 1.5, top: "#a8325f", low: "#ffa48c", glow: "#ffb27a", lit: "#a02550", shade: "#520c30", letter: "#f08a94", fill: 0.55, wet: 0.8, polish: 0.9, haze: 0.012, grain: 0.04 },
  // Over the island, quickly up: coral, sand, then green.
  { t: 1.22, el: 21, az: 42, soft: 0.03, sun: "#ffd9b0", power: 1.5, top: "#d9707c", low: "#ffcfae", glow: "#ffd0a0", lit: "#c9625a", shade: "#651f38", letter: "#ffc2ae", fill: 0.5, wet: 0.35, polish: 0.6, haze: 0.012, grain: 0.035 },
  { t: 1.45, el: 30, az: 78, soft: 0.02, sun: "#ffefd8", power: 1.6, top: "#5fa9ad", low: "#ffe2bd", glow: "#ffe2bd", lit: "#dba676", shade: "#6e3f3a", letter: "#fff1e2", fill: 0.45, wet: 0, polish: 0.4, haze: 0.008, grain: 0.03 },
  { t: 1.66, el: 36, az: 104, soft: 0.013, sun: "#fffaf0", power: 1.5, top: "#3b9a9b", low: "#dff3e6", glow: "#f2fff6", lit: "#9bd3c0", shade: "#256a64", letter: "#ffffff", fill: 0.42, wet: 0, polish: 0.32, haze: 0.009, grain: 0.024 },
  // Malang: high, hard and cool.
  { t: 2, el: 40, az: 126, soft: 0.009, sun: "#ffffff", power: 1.5, top: "#13777c", low: "#b9e8db", glow: "#dffaf2", lit: "#93d2c3", shade: "#17645f", letter: "#ffffff", fill: 0.42, wet: 0, polish: 0.3, haze: 0.012, grain: 0.02 },
  // The exam year is over, it is still dark.
  { t: 3, el: -3, az: 24, soft: 0.05, sun: "#ff9d5c", power: 0, top: "#040820", low: "#1c2a66", glow: "#2a2f7a", lit: "#0c1640", shade: "#050a24", letter: "#5c74c4", fill: 0.5, wet: 0, polish: 0.7, haze: 0.012, grain: 0.07 },
  { t: 3.4, el: 2.5, az: 11, soft: 0.05, sun: "#ff8f4a", power: 1.4, top: "#2a1a55", low: "#f0703f", glow: "#ff8a3c", lit: "#4b2147", shade: "#1a0c2e", letter: "#d9724e", fill: 0.42, wet: 0, polish: 0.75, haze: 0.012, grain: 0.05 },
  { t: 3.7, el: 17, az: 50, soft: 0.03, sun: "#ffd98a", power: 1.3, top: "#f08a1e", low: "#ffc85a", glow: "#ffd070", lit: "#f2a01c", shade: "#8f4205", letter: "#ffdf86", fill: 0.6, wet: 0, polish: 0.5, haze: 0.012, grain: 0.03 },
  // Depok, in jacket yellow.
  { t: 4, el: 36, az: 126, soft: 0.014, sun: "#fff3cf", power: 1.5, top: "#ffae00", low: "#ffdf5a", glow: "#fff2b0", lit: "#ffc915", shade: "#b86a00", letter: "#fff4c4", fill: 0.4, wet: 0, polish: 0.24, haze: 0.012, grain: 0.02 },
];
/** Where the camera is. `s` counts cities, `pitch` and `yaw` are degrees, `x` and `y` place the name on the screen. */
const shots = [
  { t: 0, s: 0, far: 1.04, pitch: 7, yaw: 0, x: 0, y: 0.34 },
  { t: 1, s: 0, far: 0.94, pitch: 10, yaw: -5, x: 0, y: 0.1 },
  { t: 1.5, s: 0.6, far: 3.1, pitch: 19, yaw: -34, x: 0, y: 0.2 },
  { t: 2, s: 1, far: 1, pitch: 15, yaw: 0, x: 0, y: 0.12 },
  { t: 3, s: 1, far: 1, pitch: 9, yaw: 4, x: 0, y: 0.16 },
  { t: 3.5, s: 1.5, far: 2.7, pitch: 9, yaw: 0, x: 0, y: 0.3 },
  { t: 4, s: 2, far: 1, pitch: 15, yaw: 0, x: 0, y: 0.12 },
];
/** A phone sees less to the sides, so halfway it stays closer and looks at one thing: the city behind, then the sun. */
const phoneShots = shots.map((shot) => (shot.t === 1.5 ? { ...shot, s: 0.42, far: 1.55, pitch: 15, yaw: -26, y: 0.14 } : shot.t === 3.5 ? { ...shot, far: 1.5, y: 0.22 } : shot));

const smooth = (k: number) => k * k * (3 - 2 * k);
/** Between two stops. Colours are mixed as light, numbers glide in and out. */
function between<K extends { t: number }>(list: K[], t: number) {
  const i = Math.max(1, list.findIndex((k) => k.t >= t));
  const at = i < 1 || t >= list.at(-1)!.t ? list.length - 1 : i;
  const [a, b] = [list[at - 1]!, list[at]!];
  return [a, b, smooth(THREE.MathUtils.clamp((t - a.t) / (b.t - a.t), 0, 1))] as const;
}

/** World units for one degree on the map. */
const DEGREE = 3.6;
const WIDTH = 7;
/** Every letter hops in its own note, in semitones. */
const SCALE = [0, 2, 4, 7, 9, 12];
const FRONT = new THREE.Vector3(0, 0, 1);
const TILE = 1024;

const LIGHT = /* glsl */ `
  uniform vec3 sunDir, sunCol, skyTop, skyLow, glow;
  uniform float haze, grain, time, span;
  float speck(vec2 p) { return fract(52.9829189 * fract(dot(p, vec2(0.06711056, 0.00583715)))); }
  vec3 skyAt(vec3 d) {
    float h = clamp(d.y / span, 0.0, 1.0);
    vec3 c = mix(skyLow, skyTop, pow(h, 0.78));
    float s = max(dot(d, sunDir), 0.0);
    // Low, the glow lies along the horizon. High, it stands around the sun.
    float lie = mix(exp(-max(d.y, 0.0) * 12.0), 1.0, smoothstep(0.3, 0.55, span));
    return c + glow * (0.3 * pow(s, 7.0) * lie + 0.42 * pow(s, 90.0));
  }
  vec3 air(vec3 c, vec3 eye, float far) {
    return mix(c, skyAt(normalize(vec3(eye.x, 0.012, eye.z))), 1.0 - exp(-pow(far * haze, 2.2)));
  }
  vec4 finish(vec3 c) {
    vec4 o = linearToOutputTexel(vec4(max(c, 0.0), 1.0));
    float n = fract(sin(dot(gl_FragCoord.xy + floor(fract(time * 0.37) * 97.0), vec2(12.9898, 78.233))) * 43758.5453);
    o.rgb += (n - 0.5) * grain;
    return o;
  }`;

/** Shadows that are tight where a letter touches the floor and soft where they end. */
const SHADE = /* glsl */ `
  uniform sampler2D tDepth;
  uniform mat4 lamp[3];
  uniform vec2 lampSize[3];
  uniform vec3 stands;
  uniform float soft;
  const float RANGE = 90.0;
  vec4 inLamp(vec3 p, out vec2 size, out float tile) {
    float a = abs(p.x - stands.x), b = abs(p.x - stands.y), c = abs(p.x - stands.z);
    if (a < b && a < c) { tile = 0.0; size = lampSize[0]; return lamp[0] * vec4(p, 1.0); }
    if (b < c) { tile = 1.0; size = lampSize[1]; return lamp[1] * vec4(p, 1.0); }
    tile = 2.0; size = lampSize[2]; return lamp[2] * vec4(p, 1.0);
  }
  float depthAt(vec2 uv, float tile) {
    if (uv.x < 0.002 || uv.x > 0.998 || uv.y < 0.002 || uv.y > 0.998) return 1.0;
    return texture2D(tDepth, vec2((uv.x + tile) / 3.0, uv.y)).r;
  }
  vec2 spiral(float i, float n, float turn) {
    float a = i * 2.39996 + turn;
    return sqrt((i + 0.5) / n) * vec2(cos(a), sin(a));
  }
  float shadowAt(vec3 p, float bias) {
    vec2 size; float tile;
    vec3 q = inLamp(p, size, tile).xyz * 0.5 + 0.5;
    float turn = speck(gl_FragCoord.xy) * 6.2832;
    float reach = clamp((q.z * RANGE - 20.0) * soft, 0.03, 1.1);
    float sum = 0.0, hits = 0.0;
    for (float i = 0.0; i < 10.0; i++) {
      float d = depthAt(q.xy + spiral(i, 10.0, turn) * reach / size, tile);
      if (d < 0.9999 && d < q.z - bias) { sum += d; hits++; }
    }
    if (hits < 0.5) return 0.0;
    float wide = clamp((q.z - sum / hits) * RANGE * soft, 0.006, 1.1);
    float dark = 0.0;
    for (float i = 0.0; i < 18.0; i++) {
      float d = depthAt(q.xy + spiral(i, 18.0, turn) * wide / size, tile);
      dark += d < 0.9999 && d < q.z - bias ? 1.0 : 0.0;
    }
    return dark / 18.0;
  }`;

export async function mountTrip({ root, canvas, cities }: Options) {
  const phone = window.matchMedia("(max-width: 760px)").matches;
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" });
  renderer.debug.checkShaderErrors = process.env.NODE_ENV !== "production";
  renderer.autoClear = false;
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(30, 1, 0.5, 400);

  const tile = phone ? 640 : TILE;
  const shadows = new THREE.WebGLRenderTarget(tile * 3, tile, { depthTexture: new THREE.DepthTexture(tile * 3, tile, THREE.UnsignedIntType) });
  const mirror = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter });
  const c = (hex = "#000") => ({ value: new THREE.Color(hex) });
  const f = (n = 0) => ({ value: n });
  const u = {
    sunDir: { value: new THREE.Vector3(0, 1, 0) },
    sunCol: c(),
    skyTop: c(),
    skyLow: c(),
    glow: c(),
    haze: f(),
    /** How high the colour of the horizon reaches. */
    span: f(0.55),
    grain: f(),
    time: f(),
    lit: c(),
    shade: c(),
    letter: c(),
    fill: f(),
    wet: f(),
    polish: f(),
    soft: f(),
    disc: f(),
    sunHue: c(),
    tDepth: { value: shadows.depthTexture },
    tMirror: { value: mirror.texture },
    screen: { value: new THREE.Vector2(1, 1) },
    lamp: { value: cities.map(() => new THREE.Matrix4()) },
    lampSize: { value: cities.map(() => new THREE.Vector2(1, 1)) },
    stands: { value: new THREE.Vector3() },
    drawn: f(),
  };

  // ---- places ----
  const [, middle] = cities as [City, City, City];
  const places = cities.map(({ lat, lon }) => new THREE.Vector3((lon - middle.lon) * DEGREE, 0, (middle.lat - lat) * DEGREE));
  const [palopo, malang, depok] = places as [THREE.Vector3, THREE.Vector3, THREE.Vector3];
  u.stands.value.set(palopo.x, malang.x, depok.x);
  /** The road runs just in front of the names. */
  const step = new THREE.Vector3(0, 0, 1.5);
  const bend = (x: number, z: number) => new THREE.Vector3(x * DEGREE, 0, z * DEGREE);
  const roads = [
    new THREE.CubicBezierCurve3(palopo.clone().add(step), palopo.clone().add(step).add(bend(-0.6, 2.7)), malang.clone().add(step).add(bend(2.8, 0)), malang.clone().add(step)),
    new THREE.CubicBezierCurve3(malang.clone().add(step), malang.clone().add(step).add(bend(-2.2, 0)), depok.clone().add(step).add(bend(1.7, 1.1)), depok.clone().add(step)),
  ];

  // ---- letters ----
  const glyphs = letters as unknown as Record<string, [number, string]>;
  const cut = new Map<string, THREE.BufferGeometry>();
  const stone = new THREE.ShaderMaterial({
    uniforms: u,
    vertexShader: "varying vec3 vW, vN; void main() { vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; vN = normalize(mat3(modelMatrix) * normal); gl_Position = projectionMatrix * viewMatrix * w; }",
    fragmentShader: /* glsl */ `
      varying vec3 vW, vN;
      uniform vec3 letter, lit, shade;
      uniform float fill;
      ${LIGHT}
      ${SHADE}
      void main() {
        vec3 N = normalize(vN);
        vec3 eye = normalize(vW - cameraPosition);
        float nv = clamp(dot(N, -eye), 0.0, 1.0);
        float up = N.y * 0.5 + 0.5;
        float day = max(dot(N, sunDir), 0.0);
        if (day > 0.0) day *= 1.0 - shadowAt(vW + N * 0.05, 0.0012);
        // Light from the whole sky, and what the floor throws back up.
        vec3 around = mix(lit * 0.75, mix(skyLow, skyTop, 0.35), smoothstep(0.1, 0.9, up));
        float touch = mix(0.45, 1.0, smoothstep(0.0, 0.7, vW.y));
        vec3 c = letter * (around * fill * touch + sunCol * day);
        float edge = 0.035 + 0.965 * pow(1.0 - nv, 5.0);
        c += edge * skyAt(reflect(eye, N)) * 0.55 * touch;
        vec3 H = normalize(sunDir - eye);
        c += sunCol * day * pow(max(dot(N, H), 0.0), 90.0) * 0.5;
        // The sun behind a letter wraps around its soft edges.
        c += glow * pow(max(dot(eye, sunDir), 0.0), 4.0) * pow(1.0 - nv, 2.0) * 0.8;
        gl_FragColor = finish(air(c, eye, length(vW - cameraPosition)));
      }`,
  });
  type Letter = { mesh: THREE.Mesh; hop: Spring; turn: Spring; x: number; half: number; top: number; base: number };
  const all: Letter[] = [];
  const words = cities.map(({ name }, city) => {
    const word = new THREE.Group();
    word.position.copy(places[city]!);
    const advance = [...name].map((l) => glyphs[l]![0] - 38);
    const size = WIDTH / (advance.reduce((a, b) => a + b, 0) / 1000);
    // The word stands on a low step, and the tails of p and g run down over its front edge to the floor.
    const tail = 0.212 * size;
    const step = new THREE.Mesh(slab(rounded(WIDTH + 0.5, tail - 0.01, 0.05), 1.3, 0.035, 4, 6), stone);
    step.position.set(0, tail / 2, -0.62);
    word.add(step);
    let x = -WIDTH / 2;
    [...name].forEach((l, i) => {
      const wide = (advance[i]! / 1000) * size;
      let shape = cut.get(l + size);
      if (!shape) {
        shape = carve(glyphs[l]![1], size / 1000, 0.62);
        shape.translate(-(glyphs[l]![0] / 2000) * size, 0, 0);
        shape.computeBoundingBox();
        cut.set(l + size, shape);
      }
      const mesh = new THREE.Mesh(shape, stone);
      mesh.position.set(x + wide / 2, tail, 0);
      word.add(mesh);
      all.push({ mesh, hop: new Spring(0, { response: 0.52, damping: 0.3 }), turn: new Spring(0, { response: 0.6, damping: 0.35 }), x: places[city]!.x + x + wide / 2, half: wide / 2, top: tail + shape.boundingBox!.max.y, base: tail });
      x += wide;
    });
    scene.add(word);
    return word;
  });

  // ---- floor ----
  const floor = new THREE.Mesh(
    new THREE.PlaneGeometry(900, 900).rotateX(-Math.PI / 2),
    new THREE.ShaderMaterial({
      uniforms: u,
      vertexShader: "varying vec3 vW; void main() { vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }",
      fragmentShader: /* glsl */ `
        varying vec3 vW;
        uniform vec3 lit, shade;
        uniform vec2 screen;
        uniform float wet, polish, disc;
        uniform sampler2D tMirror;
        ${LIGHT}
        ${SHADE}
        vec2 wave(vec2 p, vec2 dir, float len, float speed) {
          float k = 6.2832 / len;
          return dir * cos(dot(p, dir) * k + time * speed);
        }
        void main() {
          vec3 eye = vW - cameraPosition;
          float far = length(eye);
          eye /= far;
          vec2 p = vW.xz;
          vec3 N = vec3(0.0, 1.0, 0.0);
          if (wet > 0.0) {
            vec2 q = p + 0.35 * vec2(sin(p.y * 0.7 + time * 0.5), sin(p.x * 0.6 - time * 0.4));
            vec2 s = wave(q, normalize(vec2(0.3, 1.0)), 2.6, 1.1) * 0.5 + wave(q, normalize(vec2(-0.7, 1.0)), 1.45, 1.6) * 0.42 + wave(q, normalize(vec2(0.9, 0.8)), 0.8, 2.1) * 0.34 + wave(q, normalize(vec2(-0.2, 1.0)), 0.43, 2.9) * 0.3;
            N = normalize(vec3(s.x * 0.05 * wet, 1.0, s.y * 0.05 * wet));
          }
          float dark = shadowAt(vec3(p.x, 0.0, p.y), 0.0004);
          vec3 c = mix(lit, shade, dark * smoothstep(0.0, 0.05, sunDir.y));
          // One fine line for every degree on the map.
          vec2 g = p / ${DEGREE.toFixed(1)};
          vec2 d = abs(fract(g - 0.5) - 0.5) / fwidth(g);
          float line = (1.0 - clamp(min(d.x, d.y) - 0.1, 0.0, 1.0)) * exp(-far * 0.012) * (1.0 - wet);
          c = mix(c, mix(shade, lit, 0.45), line * 0.8);
          vec3 R = reflect(eye, N);
          R.y = abs(R.y);
          float edge = 0.03 + 0.97 * pow(1.0 - clamp(dot(N, -eye), 0.0, 1.0), mix(3.4, 2.6, wet));
          vec2 at = gl_FragCoord.xy / screen;
          at.y = 1.0 - at.y;
          float lod = mix(2.6, 0.6, wet);
          float turn = speck(gl_FragCoord.xy) - 0.5;
          vec4 seen = vec4(0.0);
          for (float i = -1.0; i < 2.0; i++) seen += textureLod(tMirror, at + N.xz * vec2(1.1, 2.4) * wet / (1.0 + far * 0.03) + vec2(i + turn, i * 0.4) * exp2(lod) * 0.7 / screen, lod);
          seen /= 3.0;
          vec3 back = skyAt(R) * (1.0 - seen.a) + seen.rgb;
          c = mix(c, back, clamp(edge * polish * 1.15, 0.0, 1.0));
          // The road of light the sun leaves on water.
          float spark = max(dot(R, sunDir), 0.0);
          c += sunCol * (pow(spark, 900.0) * 3.0 + pow(spark, 120.0) * 0.35) * wet * (1.0 - seen.a) * disc;
          gl_FragColor = finish(air(c, eye, far));
        }`,
    }),
  );
  floor.frustumCulled = false;
  scene.add(floor);

  // ---- the road ----
  const road = new THREE.Mesh(
    ribbon(roads, 0.05),
    new THREE.ShaderMaterial({
      uniforms: u,
      transparent: true,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -4,
      polygonOffsetUnits: -4,
      vertexShader: "attribute float far; varying vec3 vW; varying float vFar; void main() { vFar = far; vW = position; gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.0); }",
      fragmentShader: /* glsl */ `
        varying vec3 vW; varying float vFar;
        uniform vec3 letter, shade;
        uniform float drawn;
        ${LIGHT}
        void main() {
          if (vFar > drawn) discard;
          vec3 eye = normalize(vW - cameraPosition);
          vec3 c = letter * 0.8 + sunCol * 0.35 + skyAt(reflect(eye, vec3(0.0, 1.0, 0.0))) * 0.25;
          gl_FragColor = finish(air(c, eye, length(vW - cameraPosition)));
        }`,
    }),
  );
  road.frustumCulled = false;
  road.renderOrder = 2;
  scene.add(road);

  // ---- sky ----
  const sky = new THREE.Mesh(
    new THREE.PlaneGeometry(2, 2),
    new THREE.ShaderMaterial({
      uniforms: { ...u, back: { value: new THREE.Matrix4() }, eyeWorld: { value: new THREE.Matrix4() } },
      depthTest: false,
      depthWrite: false,
      vertexShader: "uniform mat4 back, eyeWorld; varying vec3 vD; void main() { vec4 v = back * vec4(position.xy, 1.0, 1.0); vD = mat3(eyeWorld) * (v.xyz / v.w); gl_Position = vec4(position.xy, 0.0, 1.0); }",
      fragmentShader: /* glsl */ `
        varying vec3 vD;
        uniform float disc;
        uniform vec3 sunHue;
        ${LIGHT}
        void main() {
          vec3 d = normalize(vD);
          vec3 c = skyAt(vec3(d.x, max(d.y, 0.0), d.z));
          float s = dot(d, sunDir);
          float a = acos(clamp(s, -1.0, 1.0));
          c = mix(c, mix(sunHue, vec3(1.0), 0.45) * 1.08, smoothstep(0.0375, 0.0355, a) * disc);
          c += glow * exp(-a * 9.0) * 0.45 * disc;
          gl_FragColor = finish(c);
        }`,
    }),
  );
  sky.frustumCulled = false;
  sky.renderOrder = -10;
  scene.add(sky);

  // ---- shadows ----
  const plain = new THREE.MeshBasicMaterial({ colorWrite: false, side: THREE.DoubleSide });
  const lamps = cities.map(() => new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 90));
  const corner = new THREE.Vector3();
  function castShadows() {
    floor.visible = road.visible = sky.visible = false;
    scene.overrideMaterial = plain;
    renderer.setRenderTarget(shadows);
    renderer.clear();
    cities.forEach((_, i) => {
      const cam = lamps[i]!;
      const at = places[i]!;
      cam.position.copy(at).addScaledVector(u.sunDir.value, 20);
      cam.up.set(0, 1, 0);
      cam.lookAt(at);
      cam.updateMatrixWorld();
      const box = new THREE.Box2();
      for (let k = 0; k < 8; k++) {
        corner.set(at.x + (k & 1 ? 1 : -1) * (WIDTH / 2 + 0.4), k & 2 ? 3.6 : -0.05, (k & 4 ? 0.45 : -1.4) + at.z).applyMatrix4(cam.matrixWorldInverse);
        box.expandByPoint(new THREE.Vector2(corner.x, corner.y));
      }
      [cam.left, cam.right, cam.bottom, cam.top] = [box.min.x, box.max.x, box.min.y, box.max.y];
      cam.updateProjectionMatrix();
      u.lampSize.value[i]!.set(cam.right - cam.left, cam.top - cam.bottom);
      u.lamp.value[i]!.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse);
      words.forEach((w, k) => (w.visible = k === i));
      shadows.viewport.set(i * tile, 0, tile, tile);
      renderer.setRenderTarget(shadows);
      renderer.render(scene, cam);
    });
    words.forEach((w) => (w.visible = true));
    scene.overrideMaterial = null;
    floor.visible = road.visible = sky.visible = true;
  }

  // ---- the letters upside down in the floor ----
  const under = new THREE.PerspectiveCamera();
  under.matrixAutoUpdate = under.matrixWorldAutoUpdate = false;
  const upside = new THREE.Matrix4().makeScale(1, -1, 1);
  function reflect() {
    under.projectionMatrix.copy(camera.projectionMatrix);
    under.projectionMatrix.elements[9]! *= -1;
    under.projectionMatrixInverse.copy(under.projectionMatrix).invert();
    under.matrixWorld.copy(upside).multiply(camera.matrixWorld).multiply(upside);
    under.matrixWorldInverse.copy(under.matrixWorld).invert();
    floor.visible = road.visible = sky.visible = false;
    renderer.setRenderTarget(mirror);
    renderer.setClearColor(0, 0);
    renderer.clear();
    renderer.render(scene, under);
    renderer.setRenderTarget(null);
    floor.visible = road.visible = sky.visible = true;
  }

  // ---- the page ----
  /** Stretches of the page where this scene can be seen, and the hours they cover. */
  let windows: { top: number; bottom: number; start: number; end: number; from: number; to: number }[] = [];
  let tall = window.innerHeight;
  function measure() {
    tall = canvas.parentElement!.offsetHeight;
    windows = [...root.querySelectorAll<HTMLElement>("[data-hours]")].map((el, i) => {
      const [from, to] = el.dataset.hours!.split(" ").map(Number) as [number, number];
      const top = el.getBoundingClientRect().top + window.scrollY;
      const bottom = top + el.offsetHeight;
      return { top, bottom, from, to, start: i ? top - tall * 0.45 : 0, end: bottom - tall * (i ? 0.92 : 0.45) };
    });
  }
  function hour(y: number) {
    let t = windows[0]?.from ?? 0;
    let past = 0;
    for (const w of windows) {
      // Between two stretches a chapter covers the scene, and the hours in between go by unseen.
      if (y < w.start) return y > (past + w.start) / 2 ? w.from : t;
      past = w.end;
      t = w.from + (w.to - w.from) * THREE.MathUtils.clamp((y - w.start) / (w.end - w.start), 0, 1);
    }
    return t;
  }
  const open = (y: number) => windows.some((w) => w.top < y + tall * 1.45 && w.bottom > y - tall * 0.45);

  // ---- size ----
  let dpr = Math.min(window.devicePixelRatio, 2);
  let near = 13;
  let aspect = 1;
  function resize() {
    const { offsetWidth: w, offsetHeight: h } = canvas.parentElement!;
    if (!w || !h) return;
    renderer.setPixelRatio(dpr);
    renderer.setSize(w, h, false);
    renderer.getDrawingBufferSize(u.screen.value);
    mirror.setSize(Math.ceil(u.screen.value.x / 2), Math.ceil(u.screen.value.y / 2));
    aspect = w / h;
    camera.aspect = aspect;
    camera.fov = aspect < 0.8 ? 42 : 30;
    camera.updateProjectionMatrix();
    // The name takes most of a phone and two thirds of a desk.
    const share = aspect < 0.8 ? 0.83 : aspect < 1.3 ? 0.78 : 0.68;
    near = WIDTH / share / (2 * Math.tan((camera.fov * Math.PI) / 360) * aspect);
    measure();
    wake();
  }

  // ---- hands ----
  const lean = { x: new Spring(0, feels.follow), y: new Spring(0, feels.follow) };
  const ray = new THREE.Raycaster();
  const ndc = new THREE.Vector2();
  const plane = new THREE.Plane();
  const spot = new THREE.Vector3();
  let touched: Letter | null = null;
  const touch = (e: PointerEvent) => {
    const el = e.target as Element | null;
    if (!el?.closest?.("[data-hours]") || el.closest("a, button")) return (touched = null);
    ndc.set((e.clientX / canvas.clientWidth) * 2 - 1, -((e.clientY - canvas.getBoundingClientRect().top) / canvas.clientHeight) * 2 + 1);
    if (e.pointerType === "mouse") {
      lean.x.to = ndc.x;
      lean.y.to = ndc.y;
      wake();
    }
    // A finger doesn’t aim for the stroke: anywhere inside a letter’s box counts.
    ray.setFromCamera(ndc, camera);
    let letter: Letter | null = null;
    for (const at of places) {
      if (!ray.ray.intersectPlane(plane.set(FRONT, -at.z - 0.3), spot) || spot.y < 0 || Math.abs(spot.x - at.x) > WIDTH / 2) continue;
      letter = all.find((l) => Math.abs(spot.x - l.x) < l.half && spot.y < l.top) ?? null;
      if (letter) break;
    }
    if (letter && letter !== touched) {
      letter.hop.v += 5;
      letter.turn.v += (spot.x < letter.x ? 1 : -1) * 1.6;
      play("pickup", { speed: 0.35, pan: ndc.x * 0.6, pitch: SCALE[all.indexOf(letter) % SCALE.length]! });
      wake();
    }
    touched = letter;
  };
  window.addEventListener("pointermove", touch, { passive: true });
  window.addEventListener("pointerdown", touch, { passive: true });

  // ---- one frame ----
  const now = new Spring(0, { response: 0.16, damping: 1 });
  const focus = new THREE.Vector3();
  const tint = new THREE.Color();
  const mix = (into: { value: THREE.Color }, a: string, b: string, k: number) => into.value.set(a).lerp(tint.set(b), k);
  function pose(t: number) {
    const [a, b, k] = between(looks, t);
    const n = (key: "el" | "az" | "soft" | "power" | "fill" | "wet" | "polish" | "haze" | "grain") => a[key] + (b[key] - a[key]) * k;
    // A phone sees a narrow slice of the horizon, so the rising sun stands closer to the middle there.
    const slice = Math.min(1, Math.atan(Math.tan((camera.fov * Math.PI) / 360) * aspect) / 0.4);
    let az = n("az");
    az *= 1 - (1 - slice) * THREE.MathUtils.smoothstep(80 - az, 0, 50);
    const el = THREE.MathUtils.degToRad(n("el"));
    az = THREE.MathUtils.degToRad(az + lean.x.x * 5);
    u.sunDir.value.set(Math.sin(az) * Math.cos(el), Math.sin(el), -Math.cos(az) * Math.cos(el));
    mix(u.sunCol, a.sun, b.sun, k).multiplyScalar(n("power"));
    mix(u.sunHue, a.sun, b.sun, k);
    mix(u.skyTop, a.top, b.top, k);
    mix(u.skyLow, a.low, b.low, k);
    mix(u.glow, a.glow, b.glow, k);
    mix(u.lit, a.lit, b.lit, k);
    mix(u.shade, a.shade, b.shade, k);
    mix(u.letter, a.letter, b.letter, k);
    u.soft.value = n("soft");
    u.fill.value = n("fill");
    u.wet.value = n("wet");
    u.polish.value = n("polish");
    u.haze.value = (n("haze") * 13) / near;
    u.span.value = 0.25 + 0.3 * THREE.MathUtils.smoothstep(n("el"), 5, 30);
    u.grain.value = n("grain");
    u.disc.value = THREE.MathUtils.smoothstep(n("el"), -3, 0);

    const [p, q, j] = between(aspect < 0.8 ? phoneShots : shots, t);
    const m = (key: "s" | "far" | "pitch" | "yaw" | "x" | "y") => p[key] + (q[key] - p[key]) * j;
    const s = m("s");
    const leg = Math.min(1, Math.floor(s));
    const along = roads[leg]!.getPointAt(THREE.MathUtils.clamp(s - leg, 0, 1));
    focus.copy(along).sub(step);
    u.drawn.value = THREE.MathUtils.clamp(s + 0.12, 0, 2) * (t < 0.98 ? 0 : 1);
    const far = near * m("far");
    const pitch = THREE.MathUtils.degToRad(m("pitch") + lean.y.x * 1.2);
    const yaw = THREE.MathUtils.degToRad(m("yaw") - lean.x.x * 2.4);
    camera.position.set(focus.x + Math.sin(yaw) * Math.cos(pitch) * far, Math.sin(pitch) * far + 0.4, focus.z + Math.cos(yaw) * Math.cos(pitch) * far);
    camera.lookAt(focus.x, 0.8, focus.z);
    camera.updateProjectionMatrix();
    // Shifting the lens keeps the letters upright while the name moves on the screen.
    camera.projectionMatrix.elements[9]! += m("y");
    camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();
    camera.updateMatrixWorld();
    const back = (sky.material as THREE.ShaderMaterial).uniforms;
    (back.back!.value as THREE.Matrix4).copy(camera.projectionMatrixInverse);
    (back.eyeWorld!.value as THREE.Matrix4).copy(camera.matrixWorld);
  }

  let frame = 0;
  let last = 0;
  let slow = 0;
  let dead = false;
  let first = true;
  function draw(dt: number) {
    u.time.value = (u.time.value + dt) % 600;
    let busy = false;
    for (const s of [now, lean.x, lean.y]) {
      s.step(dt);
      busy ||= !s.resting;
    }
    for (const { mesh, hop, turn, base } of all) {
      if (hop.resting && turn.resting) continue;
      hop.step(dt);
      turn.step(dt);
      // The floor is hard: a letter that lands bounces.
      if (hop.x < 0) {
        if (hop.v < -1.6) play("drop", { speed: Math.min(1, -hop.v / 6), pan: ndc.x * 0.6 });
        hop.x = 0;
        hop.v = Math.abs(hop.v) * 0.55;
      }
      mesh.position.y = base + hop.x;
      mesh.rotation.z = turn.x * 0.4;
      busy = true;
    }
    pose(now.x);
    castShadows();
    reflect();
    renderer.setRenderTarget(null);
    renderer.clear();
    renderer.render(scene, camera);
    return busy;
  }
  function loop(ms: number) {
    frame = 0;
    if (dead || document.hidden || !open(window.scrollY)) return void (last = 0);
    const gap = last ? ms - last : 16;
    last = ms;
    if (gap > 24 && gap < 120) slow++;
    else slow = Math.max(0, slow - 0.5);
    if (slow > 20 && dpr > 1) {
      // Fewer pixels, not fewer frames.
      dpr = Math.max(1, dpr - 0.35);
      slow = 0;
      resize();
    }
    now.to = hour(window.scrollY);
    if (first || Math.abs(now.to - now.x) > 0.9) now.set(now.to);
    first = false;
    const busy = draw(Math.min(gap / 1000, 0.05));
    // Water never lies still. On dry ground a scene at rest costs nothing.
    if (busy || u.wet.value > 0.02) frame = requestAnimationFrame(loop);
    else last = 0;
  }
  function wake() {
    frame ||= requestAnimationFrame(loop);
  }
  const ro = new ResizeObserver(resize);
  ro.observe(canvas.parentElement!);
  ro.observe(root);
  const shown = () => !document.hidden && wake();
  window.addEventListener("scroll", wake, { passive: true });
  document.addEventListener("visibilitychange", shown);
  const lost = (e: Event) => e.preventDefault();
  canvas.addEventListener("webglcontextlost", lost);
  canvas.addEventListener("webglcontextrestored", wake);

  resize();
  await renderer.compileAsync(scene, camera);

  return {
    destroy() {
      dead = true;
      cancelAnimationFrame(frame);
      ro.disconnect();
      window.removeEventListener("scroll", wake);
      window.removeEventListener("pointermove", touch);
      window.removeEventListener("pointerdown", touch);
      document.removeEventListener("visibilitychange", shown);
      scene.traverse((n) => {
        if (!(n instanceof THREE.Mesh)) return;
        n.geometry.dispose();
        (n.material as THREE.Material).dispose();
      });
      plain.dispose();
      shadows.depthTexture?.dispose();
      shadows.dispose();
      mirror.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
    },
  };
}

/** One letter from its outline: M, L, H, V, Q, C and Z in font units. */
function carve(path: string, scale: number, depth: number) {
  const out = new THREE.ShapePath();
  let [x, y] = [0, 0];
  for (const [, op, rest] of path.matchAll(/([MLHVQCZ])([^MLHVQCZ]*)/g)) {
    const n = (rest!.match(/-?\d+(\.\d+)?/g) ?? []).map((v) => Number(v) * scale);
    if (op === "M") out.moveTo((x = n[0]!), (y = n[1]!));
    if (op === "H") for (const v of n) out.lineTo((x = v), y);
    if (op === "V") for (const v of n) out.lineTo(x, (y = v));
    if (op === "L") for (let i = 0; i < n.length; i += 2) out.lineTo((x = n[i]!), (y = n[i + 1]!));
    if (op === "Q") for (let i = 0; i < n.length; i += 4) out.quadraticCurveTo(n[i]!, n[i + 1]!, (x = n[i + 2]!), (y = n[i + 3]!));
    if (op === "C") for (let i = 0; i < n.length; i += 6) out.bezierCurveTo(n[i]!, n[i + 1]!, n[i + 2]!, n[i + 3]!, (x = n[i + 4]!), (y = n[i + 5]!));
  }
  const shapes = out.toShapes();
  const parts = shapes.map((s) => slab(s, depth - 0.09, 0.045, 5, 14));
  return parts.length === 1 ? parts[0]! : join(parts);
}

function join(parts: THREE.BufferGeometry[]) {
  const g = new THREE.BufferGeometry();
  for (const key of ["position", "normal"]) g.setAttribute(key, new THREE.Float32BufferAttribute(parts.flatMap((p) => [...p.attributes[key]!.array]), 3));
  return g;
}

/** A flat strip along the curves, a hair above the floor. `far` counts from 0 to 2, one for each leg. */
function ribbon(curves: THREE.Curve<THREE.Vector3>[], half: number) {
  const position: number[] = [];
  const far: number[] = [];
  const index: number[] = [];
  curves.forEach((curve, leg) => {
    for (let i = 0; i <= 160; i++) {
      const at = curve.getPointAt(i / 160);
      const way = curve.getTangentAt(i / 160);
      for (const side of [-1, 1]) {
        position.push(at.x - way.z * half * side, 0.006, at.z + way.x * half * side);
        far.push(leg + i / 160);
      }
      const k = position.length / 3;
      if (i) index.push(k - 4, k - 3, k - 2, k - 2, k - 3, k - 1);
    }
  });
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(position, 3));
  g.setAttribute("far", new THREE.Float32BufferAttribute(far, 1));
  g.setIndex(index);
  return g;
}
