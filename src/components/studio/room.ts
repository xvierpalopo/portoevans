import * as THREE from "three";
import { studio as softboxes } from "@/components/head/glass";
import { feels, Spring } from "@/lib/spring";
import { toneOf, type Tone } from "@/lib/tones";

/**
 * Neutral tone mapping with a softer toe. The original subtracts the smallest channel in full, which makes deep paint
 * purer than it is: a violet wall turns into a violet screen.
 */
THREE.ShaderChunk.tonemapping_pars_fragment = THREE.ShaderChunk.tonemapping_pars_fragment.replace(
  "vec3 CustomToneMapping( vec3 color ) { return color; }",
  /* glsl */ `vec3 CustomToneMapping( vec3 c ) {
    c *= toneMappingExposure;
    float x = min(c.r, min(c.g, c.b));
    c -= 0.6 * (x < 0.08 ? x - 6.25 * x * x : 0.04);
    float p = max(c.r, max(c.g, c.b));
    if (p < 0.76) return c;
    float n = 1.0 - 0.0576 / (p + 0.24 - 0.76);
    c *= n / p;
    return mix(c, vec3(n), 1.0 - 1.0 / (0.06 * (p - n) + 1.0));
  }`,
);

/**
 * The photo studio every 3D scene below the first screen stands in: a seamless backdrop that curves into the floor,
 * one big key lamp from the upper left, a coloured rim lamp from behind, a floor polished enough to reflect, and
 * a room of soft boxes for metal and glass to look at. Units are metres-ish: the camera sees about 6 across.
 */
export type RoomOptions = {
  canvas: HTMLCanvasElement;
  tone: string | Tone;
  fov?: number;
  /** Camera distance from the middle of the set, and how high it stands. */
  distance?: number;
  height?: number;
  floor?: number;
  wall?: number;
  /** 0 is matt paper, 1 a black mirror. */
  polish?: number;
  /** Runs only while true is returned by the observer; set false for a scene that is always in view. */
  pauses?: boolean;
};

export type Room = ReturnType<typeof openRoom>;

/** What the reflection pass must not draw: the floor itself, and anything that would only add noise. */
export const NO_MIRROR = 1;

const lerpTone = (a: Tone, b: Tone, t: number, out: { deep: THREE.Color; mid: THREE.Color; key: THREE.Color }) => {
  const tmp = new THREE.Color();
  out.deep.set(a.deep).lerp(tmp.set(b.deep), t);
  out.mid.set(a.mid).lerp(tmp.set(b.mid), t);
  out.key.set(a.key).lerp(tmp.set(b.key), t);
};

export function openRoom({ canvas, tone, fov = 26, distance = 13, height = 0.35, floor = -1.75, wall = -3.4, polish = 0.55, pauses = true }: RoomOptions) {
  const phone = window.matchMedia("(max-width: 760px)").matches;
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" });
  renderer.debug.checkShaderErrors = process.env.NODE_ENV !== "production";
  renderer.toneMapping = THREE.CustomToneMapping;
  renderer.toneMappingExposure = 1;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.VSMShadowMap;
  renderer.transmissionResolutionScale = 0.5;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(fov, 1, 0.5, 60);
  const env = softboxes(renderer);
  scene.environment = env.soft;
  scene.environmentIntensity = 0.34;

  // ---- lamps ----
  const key = new THREE.SpotLight("#ffffff", 520, 0, 0.36, 1, 2);
  key.position.set(-4.6, 6.4, 7.2);
  key.target.position.set(-0.1, -1.1, 0.2);
  key.castShadow = true;
  key.shadow.mapSize.setScalar(phone ? 768 : 1024);
  key.shadow.camera.near = 3;
  key.shadow.camera.far = 22;
  key.shadow.radius = 9;
  key.shadow.blurSamples = phone ? 8 : 12;
  key.shadow.bias = -0.0006;
  const rim = new THREE.SpotLight("#ffffff", 150, 0, 0.6, 1, 2);
  rim.position.set(5.4, 3.8, -2.4);
  rim.target.position.set(0, 0, 0.4);
  const fill = new THREE.HemisphereLight("#ffffff", "#000000", 0.14);
  scene.add(key, key.target, rim, rim.target, fill);

  // ---- floor and wall, one sheet of paper ----
  const R = 1.6;
  const profile: [y: number, z: number, ny: number, nz: number][] = [];
  profile.push([floor, 14, 1, 0], [floor, wall + R, 1, 0]);
  for (let i = 1; i < 24; i++) {
    const a = (i / 24) * (Math.PI / 2);
    profile.push([floor + R - R * Math.cos(a), wall + R - R * Math.sin(a), Math.cos(a), Math.sin(a)]);
  }
  profile.push([floor + R, wall, 0, 1], [14, wall, 0, 1]);
  const W = 34;
  const sheet = new THREE.BufferGeometry();
  sheet.setAttribute("position", new THREE.Float32BufferAttribute(profile.flatMap(([y, z]) => [-W, y, z, W, y, z]), 3));
  sheet.setAttribute("normal", new THREE.Float32BufferAttribute(profile.flatMap(([, , ny, nz]) => [0, ny, nz, 0, ny, nz]), 3));
  sheet.setIndex(profile.slice(1).flatMap((_, i) => [i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 2, i * 2 + 1, i * 2 + 3]));
  const mirror = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter, samples: 0 });
  const paint = {
    tMirror: { value: mirror.texture },
    screen: { value: new THREE.Vector2(1, 1) },
    deep: { value: new THREE.Color() },
    /** A second lamp on the wall behind the product: x, y, reach and strength. */
    wash: { value: new THREE.Vector4(0.7, 0.1, 2.7, 0.5) },
    /** Where up to two things stand (x, z, half width, half depth) and how they are turned, for the dark line under them. */
    foot: { value: [new THREE.Vector4(0, 0, -1, -1), new THREE.Vector4(0, 0, -1, -1)] },
    turn: { value: [0, 0] },
    /** A bright picture that lights the floor in front of it: its corners, a tiny copy of it, and how bright it is. */
    quad: { value: [0, 1, 2, 3].map(() => new THREE.Vector3()) },
    tGlow: { value: null as THREE.Texture | null },
    glow: { value: 0 },
    polish: { value: polish },
    floorY: { value: floor },
    time: { value: 0 },
  };
  const near = /* glsl */ `
    // Light from one edge of a bright rectangle (the fit used for area lights).
    vec3 edgeF(vec3 a, vec3 b) {
      float x = dot(a, b), y = abs(x);
      float v = (0.8543985 + (0.4965155 + 0.0145206 * y) * y) / (3.417594 + (4.1616724 + y) * y);
      return cross(a, b) * (x > 0.0 ? v : 0.5 * inversesqrt(max(1.0 - x * x, 1e-7)) - v);
    }
    // The dark line where something touches the floor, tight first and then wide.
    float touch(vec2 p, vec4 f, float a) {
      if (f.z < 0.0) return 1.0;
      p -= f.xy;
      p = mat2(cos(a), sin(a), -sin(a), cos(a)) * p;
      vec2 d = abs(p) - f.zw;
      float o = length(max(d, 0.0)) + min(max(d.x, d.y), 0.0);
      return 1.0 - 0.62 * exp(-max(o, 0.0) * 9.0) - 0.3 * exp(-max(o, 0.0) * 1.7);
    }`;
  const paper = new THREE.MeshStandardMaterial({ roughness: 0.78, metalness: 0, envMapIntensity: 0.25, side: THREE.DoubleSide });
  paper.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, paint);
    shader.vertexShader = shader.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 vWorld;").replace("#include <project_vertex>", "#include <project_vertex>\nvWorld = (modelMatrix * vec4(transformed, 1.0)).xyz;");
    shader.fragmentShader = shader.fragmentShader
      .replace("#include <common>", `#include <common>\nvarying vec3 vWorld;\nuniform sampler2D tMirror;\nuniform vec2 screen;\nuniform vec3 deep;\nuniform float polish, floorY, time, glow, turn[2];\nuniform vec4 wash, foot[2];\nuniform vec3 quad[4];\nuniform sampler2D tGlow;\n${near}\nfloat speck(vec2 p) { return fract(52.9829189 * fract(dot(p, vec2(0.06711056, 0.00583715)))); }`)
      .replace(
        "#include <opaque_fragment>",
        /* glsl */ `
        // Unlit paper keeps the deep colour instead of falling to black.
        outgoingLight += deep * 0.32;
        vec2 wp = (vWorld.xy - wash.xy) / wash.z;
        outgoingLight += diffuseColor.rgb * wash.w * exp(-dot(wp, wp)) * smoothstep(floorY, floorY + 2.0, vWorld.y);
        // Paint loses a little colour as it gets lighter.
        outgoingLight = mix(outgoingLight, vec3(dot(outgoingLight, vec3(0.2126, 0.7152, 0.0722))), 0.03);
        vec2 at = gl_FragCoord.xy / screen;
        float flat_ = smoothstep(0.35, 0.0, vWorld.y - floorY);
        if (flat_ > 0.0) {
          outgoingLight *= mix(1.0, touch(vWorld.xz, foot[0], turn[0]) * touch(vWorld.xz, foot[1], turn[1]), flat_);
          if (glow > 0.0) {
            vec3 a = normalize(quad[0] - vWorld), b = normalize(quad[1] - vWorld), c = normalize(quad[2] - vWorld), d = normalize(quad[3] - vWorld);
            vec3 f = edgeF(a, b) + edgeF(b, c) + edgeF(c, d) + edgeF(d, a);
            float l = length(f);
            float e = max((l * l + abs(f.y)) / (l + 1.0), 0.0) * step(0.0, dot(cross(quad[1] - quad[0], quad[3] - quad[0]), vWorld - quad[0]));
            vec3 ax = quad[1] - quad[0];
            float u = clamp(dot(vWorld - quad[0], ax) / dot(ax, ax), 0.05, 0.95);
            outgoingLight += sRGBTransferEOTF(vec4(texture2D(tGlow, vec2(u, 0.3)).rgb, 1.0)).rgb * (diffuseColor.rgb * 0.75 + 0.1) * e * glow * flat_;
          }
        }
        if (flat_ > 0.0 && polish > 0.0) {
          vec3 eye = normalize(cameraPosition - vWorld);
          float graze = pow(1.0 - clamp(eye.y, 0.0, 1.0), 3.0);
          // Further from the thing it reflects, the picture gets softer: more blur towards the camera.
          float far = clamp((vWorld.z + 1.2) * 0.32, 0.0, 1.0);
          float lod = mix(0.4, 4.5, far);
          float n = speck(gl_FragCoord.xy) - 0.5;
          vec3 seen = vec3(0.0);
          for (int i = 0; i < 5; i++) {
            float o = (float(i) - 2.0 + n) * exp2(lod) * 0.55;
            seen += textureLod(tMirror, vec2(at.x + o * 0.3 / screen.x, 1.0 - at.y + o * 1.4 / screen.y), lod).rgb;
          }
          seen /= 5.0;
          outgoingLight = mix(outgoingLight, outgoingLight * 0.3 + seen, flat_ * polish * mix(0.45, 1.0, graze) * (1.0 - far * 0.7));
        }
        #include <opaque_fragment>`,
      )
      // Grain belongs to the picture, so it goes in last. It also breaks up the steps in a dark gradient.
      .replace(
        "#include <dithering_fragment>",
        /* glsl */ `#include <dithering_fragment>
        float g1 = speck(gl_FragCoord.xy + floor(time * 12.0) * 5.588), g2 = speck(gl_FragCoord.yx + floor(time * 12.0) * 7.31 + 17.0);
        gl_FragColor.rgb += (g1 + g2 - 1.0) * (3.2 / 255.0);`,
      );
  };
  const backdrop = new THREE.Mesh(sheet, paper);
  backdrop.receiveShadow = true;
  backdrop.frustumCulled = false;
  backdrop.layers.set(NO_MIRROR);
  backdrop.renderOrder = -20;
  scene.add(backdrop);
  camera.layers.enable(NO_MIRROR);
  for (const lamp of [key, rim, fill]) lamp.layers.enable(NO_MIRROR);

  // ---- the reflection: the same set seen from under the floor ----
  const under = new THREE.PerspectiveCamera();
  under.layers.set(0);
  const plane = new THREE.Plane();
  const clip = new THREE.Vector4();
  const q = new THREE.Vector4();
  const flip = new THREE.Matrix4().makeScale(1, -1, 1).setPosition(0, 2 * floor, 0);
  function reflect() {
    under.projectionMatrix.copy(camera.projectionMatrix);
    // Mirror the camera’s world through the floor. Handedness flips, so the front faces do too.
    under.matrixWorld.copy(flip).multiply(camera.matrixWorld).multiply(new THREE.Matrix4().makeScale(1, -1, 1));
    under.matrixWorldInverse.copy(under.matrixWorld).invert();
    plane.set(new THREE.Vector3(0, 1, 0), -floor - 0.002).applyMatrix4(under.matrixWorldInverse);
    clip.set(plane.normal.x, plane.normal.y, plane.normal.z, plane.constant);
    const p = under.projectionMatrix.elements;
    q.set((Math.sign(clip.x) + p[8]!) / p[0]!, (Math.sign(clip.y) + p[9]!) / p[5]!, -1, (1 + p[10]!) / p[14]!);
    clip.multiplyScalar(2 / clip.dot(q));
    p[2] = clip.x;
    p[6] = clip.y;
    p[10] = clip.z + 1;
    p[14] = clip.w;
    under.projectionMatrixInverse.copy(under.projectionMatrix).invert();
    under.matrixAutoUpdate = under.matrixWorldAutoUpdate = false;
    const auto = renderer.shadowMap.autoUpdate;
    const tone = renderer.toneMapping;
    const behind = scene.background;
    scene.background = null;
    renderer.shadowMap.autoUpdate = false;
    renderer.toneMapping = THREE.NoToneMapping;
    renderer.setRenderTarget(mirror);
    renderer.setClearColor(0x000000, 1);
    renderer.clear();
    renderer.render(scene, under);
    renderer.setRenderTarget(null);
    renderer.toneMapping = tone;
    renderer.shadowMap.autoUpdate = auto;
    scene.background = behind;
  }

  // ---- colour of the set ----
  const now = { deep: new THREE.Color(), mid: new THREE.Color(), key: new THREE.Color() };
  const white = new THREE.Color("#ffffff");
  function light(a: string | Tone, b = a, t = 0, power = 1) {
    lerpTone(typeof a === "string" ? toneOf(a) : a, typeof b === "string" ? toneOf(b) : b, t, now);
    paper.color.copy(now.mid);
    paint.deep.value.copy(now.deep);
    key.color.copy(now.key).lerp(white, 0.88);
    key.intensity = 520 * power;
    rim.color.copy(now.key);
    rim.intensity = 150 * power;
    fill.color.copy(now.key);
    fill.groundColor.copy(now.mid);
    scene.background = now.deep;
  }
  light(tone);

  // ---- size, pointer, loop ----
  /** `lift` raises the whole set in the picture, for phones where the words stand below it. */
  const view = { W: 1, H: 1, w: 1, h: 1, px: 1, lift: 0, wide: true, phone };
  const sized = new Set<() => void>();
  let dpr = 1;
  /** Sharp enough for the words inside a film, and never more than 3.4 million pixels to light. */
  let sharp = 2;
  function measure() {
    const box = canvas.parentElement!.getBoundingClientRect();
    if (!box.width || !box.height) return false;
    dpr = Math.min(window.devicePixelRatio, sharp, Math.sqrt(3.4e6 / (box.width * box.height)));
    view.W = box.width;
    view.H = box.height;
    renderer.setPixelRatio(dpr);
    renderer.setSize(view.W, view.H, false);
    renderer.getDrawingBufferSize(paint.screen.value);
    mirror.setSize(Math.ceil(paint.screen.value.x / 2), Math.ceil(paint.screen.value.y / 2));
    camera.aspect = view.W / view.H;
    camera.updateProjectionMatrix();
    // What the camera sees at z = 0.
    view.h = 2 * distance * Math.tan((fov * Math.PI) / 360);
    view.w = view.h * camera.aspect;
    view.px = view.H / view.h;
    view.wide = camera.aspect > 0.95;
    return true;
  }
  function resize() {
    if (!measure()) return;
    for (const f of sized) f();
    draw(0);
  }

  const look = { x: new Spring(0, feels.follow), y: new Spring(0, feels.follow) };
  const pointer = { x: 0, y: 0, inside: false };
  const fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  const move = (e: PointerEvent) => {
    const box = canvas.getBoundingClientRect();
    pointer.x = ((e.clientX - box.left) / box.width) * 2 - 1;
    pointer.y = -(((e.clientY - box.top) / box.height) * 2 - 1);
    pointer.inside = Math.abs(pointer.x) < 1 && Math.abs(pointer.y) < 1;
    if (!fine) return;
    look.x.to = THREE.MathUtils.clamp(pointer.x, -1, 1);
    look.y.to = THREE.MathUtils.clamp(pointer.y, -1, 1);
  };
  window.addEventListener("pointermove", move, { passive: true });

  const steps = new Set<(dt: number, t: number) => void>();
  const sleeps = new Set<() => void>();
  const warming = { on: false };
  let clock = 0;
  let last = 0;
  let frame = 0;
  let seen = !pauses;
  let slow = 0;
  let dead = false;
  function draw(dt: number) {
    clock += dt;
    look.x.step(dt || 1e-6);
    look.y.step(dt || 1e-6);
    // A person leaning, not a drone: the camera moves a little and keeps looking at the same thing.
    camera.position.set(look.x.x * 0.42, height - view.lift + look.y.x * 0.2, distance);
    camera.lookAt(0, -view.lift, 0);
    for (const f of steps) f(dt, clock);
    camera.updateMatrixWorld();
    paint.time.value = clock % 8;
    if (paint.polish.value > 0) reflect();
    renderer.render(scene, camera);
  }
  function loop(ms: number) {
    frame = 0;
    if (dead || !seen || document.hidden) return void (last = 0);
    const gap = last ? ms - last : 16;
    last = ms;
    // A phone that can’t keep up gets fewer pixels, not fewer frames.
    // Low power mode runs at a steady 30, and fewer pixels wouldn’t change that.
    if (gap > 24 && gap < 120 && Math.abs(gap - 33.3) > 1.5) slow++;
    else slow = Math.max(0, slow - 0.5);
    if (slow > 24 && dpr > 1.25) {
      sharp = Math.max(1.25, dpr - 0.3);
      slow = 0;
      resize();
    }
    draw(Math.min(gap / 1000, 0.05));
    frame = requestAnimationFrame(loop);
  }
  const wake = () => void (frame ||= requestAnimationFrame(loop));
  const io = new IntersectionObserver(
    ([entry]) => {
      seen = !pauses || entry!.isIntersecting;
      if (seen) wake();
      else for (const f of sleeps) f();
    },
    // Not before its first pixel shows: a phone should never draw two rooms at once.
    { rootMargin: "-1px" },
  );
  io.observe(canvas);
  // It also reports once at the start. Cutting everything again at the same size would undo the warming up.
  const ro = new ResizeObserver(() => {
    const box = canvas.parentElement!.getBoundingClientRect();
    if (box.width !== view.W || box.height !== view.H) resize();
  });
  ro.observe(canvas.parentElement!);
  const shown = () => !document.hidden && wake();
  document.addEventListener("visibilitychange", shown);
  const lost = (e: Event) => e.preventDefault();
  canvas.addEventListener("webglcontextlost", lost);
  canvas.addEventListener("webglcontextrestored", wake);

  return {
    renderer,
    scene,
    camera,
    env,
    key,
    rim,
    fill,
    view,
    pointer,
    look,
    floor,
    wall,
    paint,
    backdrop,
    light,
    resize,
    /** Runs every frame before drawing. Returns a function that takes it out again. */
    each(f: (dt: number, t: number) => void) {
      steps.add(f);
      return () => steps.delete(f);
    },
    /** Runs when the room scrolls out of sight and stops drawing. */
    sleep: (f: () => void) => void sleeps.add(f),
    /** Runs whenever the canvas changes size, and once now. */
    fit(f: () => void) {
      // The first one has to know the real size, or a phone starts out by building the wide version.
      if (view.W === 1) measure();
      sized.add(f);
      f();
    },
    /** One frame on demand, for reduced motion. */
    draw: () => draw(0),
    /**
     * Compiles everything and draws it once, seen or not, before it is shown. A graphics card takes in a shape or a
     * picture the first time it is drawn, and in the middle of a scroll that costs frames.
     */
    async warm() {
      await renderer.compileAsync(scene, camera);
      if (dead) return;
      const culled: THREE.Object3D[] = [];
      scene.traverse((n) => {
        if (!n.frustumCulled) return;
        n.frustumCulled = false;
        culled.push(n);
      });
      warming.on = true;
      draw(0);
      warming.on = false;
      for (const n of culled) n.frustumCulled = true;
    },
    /** True during that one drawing, when nothing should hide. */
    warming,
    start: wake,
    destroy() {
      dead = true;
      cancelAnimationFrame(frame);
      io.disconnect();
      ro.disconnect();
      window.removeEventListener("pointermove", move);
      document.removeEventListener("visibilitychange", shown);
      scene.traverse((n) => {
        if (!(n instanceof THREE.Mesh)) return;
        n.geometry.dispose();
        for (const m of [n.material].flat() as THREE.Material[]) m.dispose();
      });
      mirror.dispose();
      env.cube.dispose();
      env.soft.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
    },
  };
}
