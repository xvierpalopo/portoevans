import * as THREE from "three";
import { slab } from "@/components/head/glass";
import { feels, Flick, Spring } from "@/lib/spring";
import { toneOf, type Tone } from "@/lib/tones";
import { openRoom } from "./room";

const { clamp, lerp, smoothstep, smootherstep } = THREE.MathUtils;

/** The eight letters of Spartan and Natraps, traced from Inter Tight at weight 560. A thousand units to the em. */
const GLYPHS = {
  S: { wide: 607, path: "M306 -11Q223 -11 162 15Q100 41 66 90Q31 140 28 209L150 209Q153 171 174 145Q195 120 230 107Q264 94 306 94Q350 94 384 108Q418 122 438 147Q457 171 457 204Q457 234 440 253Q423 273 393 286Q363 298 323 308L240 331Q151 354 99 401Q48 448 48 525Q48 589 82 636Q117 684 176 711Q236 737 311 737Q387 737 444 711Q502 684 535 638Q568 591 570 531L451 531Q446 579 407 606Q369 632 309 632Q266 632 235 619Q205 607 188 584Q171 561 171 532Q171 500 191 480Q210 460 240 448Q269 436 298 428L367 410Q406 401 443 385Q481 370 512 345Q543 321 561 286Q579 251 579 203Q579 140 547 92Q515 43 454 16Q393 -11 306 -11Z" },
  p: { wide: 581, path: "M49 -204L49 546L165 546L165 456L174 456Q183 475 201 497Q219 520 250 536Q281 553 330 553Q394 553 445 520Q497 487 526 425Q556 362 556 272Q556 183 527 120Q498 57 447 23Q395 -10 330 -10Q283 -10 251 6Q220 22 202 45Q183 67 174 86L168 86L168 -204ZM300 89Q344 89 374 113Q404 137 419 179Q435 220 435 272Q435 325 419 365Q404 406 375 430Q345 453 300 453Q256 453 227 431Q197 409 181 368Q166 327 166 272Q166 218 181 177Q197 135 227 112Q257 89 300 89Z" },
  a: { wide: 535, path: "M206 -11Q154 -11 113 8Q71 27 47 63Q23 100 23 154Q23 200 40 230Q58 260 87 278Q117 296 154 305Q191 314 231 318Q279 324 309 328Q339 331 353 340Q367 349 367 367L367 370Q367 412 342 436Q318 459 270 459Q220 459 192 437Q163 416 152 387L40 407Q56 456 89 489Q123 521 169 537Q215 553 269 553Q305 553 344 544Q382 536 414 515Q447 494 467 457Q487 420 487 364L487 0L371 0L371 75L367 75Q356 53 335 34Q314 14 282 1Q250 -11 206 -11ZM235 79Q276 79 306 96Q336 112 351 139Q367 165 367 196L367 263Q361 258 346 253Q331 249 312 245Q293 242 275 239Q257 237 244 235Q215 231 191 222Q167 213 153 197Q139 181 139 154Q139 117 166 98Q193 79 235 79Z" },
  r: { wide: 352, path: "M49 0L49 546L164 546L164 456L170 456Q185 502 222 528Q259 553 306 553Q317 553 330 553Q343 552 352 550L352 439Q344 441 327 443Q310 445 294 445Q258 445 229 430Q200 415 184 388Q168 361 168 325L168 0Z" },
  // The font draws the stem and the bar as two pieces. Metal is cast in one, so here they are joined.
  t: { wide: 337, path: "M85 676L204 676L204 546L313 546L313 452L204 452L204 162Q204 128 219 112Q233 96 265 96Q274 96 284 97Q294 98 303 100L324 5Q305 -1 285 -4Q265 -7 245 -7Q170 -7 128 33Q85 73 85 141L85 452L7 452L7 546L85 546Z" },
  n: { wide: 567, path: "M168 321L168 0L49 0L49 546L165 546L165 454L172 454Q191 499 230 526Q270 553 332 553Q388 553 430 529Q472 505 495 459Q518 414 518 347L518 0L399 0L399 330Q399 386 369 419Q340 451 289 451Q254 451 226 435Q199 420 184 391Q168 363 168 321Z" },
  N: { wide: 705, path: "M649 728L649 0L538 0L185 511L178 511L178 0L55 0L55 728L167 728L520 217L527 217L527 728Z" },
  s: { wide: 504, path: "M470 405L362 391Q354 418 329 440Q304 462 258 462Q216 462 187 443Q159 424 159 395Q159 370 178 354Q197 338 240 328L330 309Q407 292 444 256Q482 219 482 161Q482 111 453 72Q423 33 372 11Q320 -11 253 -11Q156 -11 97 30Q37 71 24 145L140 159Q149 120 178 101Q207 82 253 82Q301 82 330 102Q360 122 360 151Q360 199 284 216L192 236Q114 253 77 291Q40 329 40 388Q40 438 67 475Q95 512 144 532Q193 553 256 553Q350 553 403 513Q456 473 470 405Z" },
} as const;
type Glyph = keyof typeof GLYPHS;

const FROM = [..."Spartan"] as Glyph[];
const TO = [..."Natraps"] as Glyph[];
/** Thick letters need a little more air between them than ink does. */
const TRACK = 0.012;
const THICK = 0.2;
const EDGE = 0.017;

function outline(letter: Glyph) {
  const { path, wide } = GLYPHS[letter];
  const [outer, ...holes] = path
    .split("Z")
    .filter(Boolean)
    .map((d) => {
      const line = new THREE.Shape();
      for (const [, kind, numbers] of d.matchAll(/([MLQ])([^MLQ]+)/g)) {
        const [a, b, c, e] = numbers!.trim().split(" ").map((n) => Number(n) / 1000) as [number, number, number, number];
        if (kind === "M") line.moveTo(a - wide / 2000, b);
        else if (kind === "L") line.lineTo(a - wide / 2000, b);
        else line.quadraticCurveTo(a - wide / 2000, b, c - wide / 2000, e);
      }
      return line;
    });
  outer!.holes.push(...holes);
  return outer!;
}

/** The middle of every letter in a word, measured from the middle of the word. */
function places(word: Glyph[]) {
  let x = 0;
  const at = word.map((letter) => {
    const w = GLYPHS[letter].wide / 1000;
    const middle = x + w / 2;
    x += w + TRACK;
    return middle;
  });
  const wide = x - TRACK;
  return { at: at.map((m) => m - wide / 2), wide };
}

/**
 * What the metal looks at. Metal has no colour of its own, only a room to mirror: black, with a few hard strips
 * overhead and behind the camera, and one orange wall low on the right.
 */
function arena(renderer: THREE.WebGLRenderer) {
  const scene = new THREE.Scene();
  const dome = new THREE.Mesh(
    new THREE.SphereGeometry(20, 48, 32),
    new THREE.ShaderMaterial({
      side: THREE.BackSide,
      vertexShader: "varying vec3 p; void main() { p = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
      fragmentShader: /* glsl */ `
        varying vec3 p;
        float card(vec3 d, vec3 to, vec2 size, float lean, float soft) {
          vec3 n = normalize(to), u = normalize(cross(vec3(0.0, 1.0, 0.0), n)), v = cross(n, u);
          float k = dot(d, n);
          if (k <= 0.0) return 0.0;
          vec2 q = vec2(dot(d, u), dot(d, v)) / k;
          q.x -= q.y * lean;
          q = abs(q) - size;
          return smoothstep(soft, -soft, q.x) * smoothstep(soft, -soft, q.y);
        }
        void main() {
          vec3 d = normalize(p);
          vec3 c = mix(vec3(0.012), vec3(0.1), smoothstep(-0.25, 0.9, d.y));
          c += vec3(8.5) * card(d, vec3(-0.75, 1.1, 0.75), vec2(0.62, 0.3), 0.2, 0.05);
          c += vec3(5.0) * card(d, vec3(0.5, 1.5, -0.2), vec2(0.9, 0.12), 0.0, 0.03);
          // Behind the camera: what the flat faces see. The strips end at a horizon, so every face is bright at
          // the top and falls into the dark at its foot.
          float rise = mix(0.12, 1.0, smoothstep(-0.13, 0.05, d.y));
          c += rise * vec3(1.8) * card(d, vec3(-0.31, 0.16, 1.0), vec2(0.075, 0.7), 0.35, 0.07);
          c += rise * vec3(1.5) * card(d, vec3(0.1, 0.12, 1.0), vec2(0.04, 0.7), 0.35, 0.03);
          c += rise * vec3(1.9) * card(d, vec3(0.42, 0.2, 1.0), vec2(0.09, 0.8), 0.35, 0.07);
          c += vec3(6.0) * card(d, vec3(-1.0, 0.1, 0.1), vec2(0.16, 0.9), 0.0, 0.05);
          c += vec3(9.0, 2.7, 0.55) * card(d, vec3(1.0, 0.18, -0.3), vec2(0.2, 0.75), 0.25, 0.1);
          c += rise * vec3(2.4, 0.85, 0.22) * card(d, vec3(1.0, 0.1, 0.32), vec2(0.05, 0.6), 0.35, 0.05);
          c += vec3(1.4, 0.36, 0.06) * card(d, vec3(0.3, -1.0, 0.35), vec2(1.1, 0.5), 0.0, 0.4);
          gl_FragColor = vec4(c, 1.0);
        }`,
    }),
  );
  scene.add(dome);
  const pmrem = new THREE.PMREMGenerator(renderer);
  const map = pmrem.fromScene(scene, 0, 0.1, 50, { size: 512 }).texture;
  pmrem.dispose();
  dome.geometry.dispose();
  dome.material.dispose();
  return map;
}

/** Thousands of fine sideways scratches, the finish a belt leaves on a milled face. */
function brushed() {
  const size = 1024;
  const sheet = document.createElement("canvas");
  sheet.width = sheet.height = size;
  const c = sheet.getContext("2d")!;
  c.fillStyle = "#808080";
  c.fillRect(0, 0, size, size);
  for (let i = 0; i < 15000; i++) {
    const long = 60 + Math.random() ** 2 * 900;
    const x = Math.random() * size;
    const y = Math.floor(Math.random() * size);
    c.fillStyle = `rgb(${Math.random() < 0.5 ? "0 0 0" : "255 255 255"} / ${0.03 + Math.random() * 0.13})`;
    for (const shift of [0, -size]) c.fillRect(x + shift, y, long, Math.random() < 0.12 ? 2 : 1);
  }
  const map = new THREE.CanvasTexture(sheet);
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.anisotropy = 16;
  return map;
}

/** 2023: a hall with half the lights off. 2025: all of them on. */
const COLD: Tone = { ...toneOf("esports"), deep: "#05070c", mid: "#141d2b", key: "#a9c6ee" };
const GOLD: Tone = { ...toneOf("esports"), deep: "#1a0800", mid: "#5c2c08", key: "#ffbe6e" };
const STEEL = new THREE.Color("#aab4c2");
const STEEL_EDGE = new THREE.Color("#dfe7f2");
const BRASS = new THREE.Color("#eba62e");
const BRASS_EDGE = new THREE.Color("#ffd684");

const SWING = { response: 0.95, damping: 0.2 };
const part = (p: number, from: number, long: number) => smootherstep(p, from, from + long);

type Options = {
  canvas: HTMLCanvasElement;
  /** The tall section the page scrolls through, and the part of it that holds still. */
  track: HTMLElement;
  pin: HTMLElement;
  /** Painted on the wall behind the word: before, in between and after. */
  years: [string, string, string];
  still: boolean;
  /** Which year is told at this point of the scroll. */
  stepAt: (p: number) => number;
  onStep: (step: number) => void;
  onTouch: (power: number) => void;
};

/**
 * Spartan in metal. The word turns around as one piece, so it is read from behind, and then every letter turns
 * itself to the front again: Natraps. How far along it is comes from the scroll position alone.
 */
export async function mountLetters({ canvas, track, pin, years, still, stepAt, onStep, onTouch }: Options) {
  const font = getComputedStyle(document.body).fontFamily;
  await document.fonts.load(`500 40px ${font}`);
  const tall = canvas.clientWidth < canvas.clientHeight * 0.95;
  const room = openRoom({ canvas, tone: COLD, floor: tall ? -0.86 : -1.62, wall: -7.6, polish: 0.96 });
  const { scene, view } = room;
  const env = arena(room.renderer);
  const grain = brushed();

  // One more lamp, on the wall behind the word. It is what the dark edges of the metal stand out against.
  const beam = new THREE.SpotLight("#ffffff", 0, 0, 0.62, 1, 1.4);
  beam.position.set(-1.6, 7.5, 1.5);
  beam.target.position.set(0.3, -0.4, room.wall);
  scene.add(beam, beam.target);

  // ---- the letters ----
  const cut = new Map<Glyph, THREE.BufferGeometry>();
  const shape = (letter: Glyph) => {
    if (!cut.has(letter)) cut.set(letter, slab(outline(letter), THICK, EDGE, 3, 8));
    return cut.get(letter)!;
  };
  const start = places(FROM);
  const end = places(TO);
  const word = new THREE.Group();
  scene.add(word);
  const letters = FROM.map((from, i) => {
    const seat = FROM.length - 1 - i;
    const to = TO[seat]!;
    const face = new THREE.MeshPhysicalMaterial({ metalness: 1, roughness: 0.34, roughnessMap: grain, bumpMap: grain, bumpScale: 0.35, anisotropy: 0.55, anisotropyRotation: Math.PI / 2, envMap: env });
    const side = new THREE.MeshPhysicalMaterial({ metalness: 1, roughness: 0.13, envMap: env });
    const make = (letter: Glyph) => {
      const mesh = new THREE.Mesh(shape(letter), [face, side]);
      mesh.castShadow = mesh.receiveShadow = true;
      return mesh;
    };
    const root = new THREE.Group();
    const first = make(from);
    const last = to === from ? first : make(to);
    root.add(first, last);
    word.add(root);
    const high = (letter: Glyph) => (letter === "S" || letter === "N" ? 0.73 : 0.55);
    return {
      root,
      first,
      last,
      face,
      side,
      seat,
      wide: Math.max(GLYPHS[from].wide, GLYPHS[to].wide) / 1000,
      grow: high(to) / high(from),
      x0: start.at[i]!,
      x1: end.at[seat]!,
      yaw: new Spring(0, SWING),
      pitch: new Spring(0, SWING),
      push: new Spring(0, feels.home),
      lean: new Spring(0, feels.follow),
    };
  });

  // ---- the year, painted on the wall ----
  // Just in front of where the paper starts to curve into the floor, or its feet would sink into it.
  const SIGN = room.wall + 1.5;
  const paints = years.map(() => {
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshStandardMaterial({ transparent: true, roughness: 0.6, envMapIntensity: 0.2, depthWrite: false }));
    mesh.receiveShadow = true;
    mesh.renderOrder = -10;
    scene.add(mesh);
    return mesh;
  });
  const back = (13 - SIGN) / 13;
  function paint(mesh: (typeof paints)[number], year: string) {
    const lines = view.wide ? [year] : [year.slice(0, 2), year.slice(2)];
    const px = 400;
    const line = 0.79;
    const sheet = document.createElement("canvas");
    const c = sheet.getContext("2d")!;
    const style = () => {
      c.font = `500 ${px}px ${font}`;
      c.letterSpacing = `${-0.05 * px}px`;
    };
    style();
    sheet.width = Math.ceil(Math.max(...lines.map((l) => c.measureText(l).width)) + px * 0.05);
    sheet.height = Math.ceil(px * (line * lines.length + 0.02));
    style();
    c.fillStyle = "#fff";
    lines.forEach((l, i) => c.fillText(l, 0, px * (0.76 + line * i)));
    mesh.material.map?.dispose();
    mesh.material.map = new THREE.CanvasTexture(sheet);
    mesh.material.map.colorSpace = THREE.SRGBColorSpace;
    mesh.material.map.anisotropy = 8;
    mesh.material.needsUpdate = true;
    const w = Math.min(view.w * back * (view.wide ? 0.8 : 0.9), (view.h * back * 0.62 * sheet.width) / sheet.height);
    mesh.scale.set(w, (w * sheet.height) / sheet.width, 1);
    mesh.position.set(0, view.h * back * (view.wide ? 0.45 : 0.46) - mesh.scale.y / 2, SIGN);
  }

  let em = 1;
  room.fit(() => {
    em = Math.min((view.w * (view.wide ? 0.89 : 0.95)) / end.wide, view.h * 0.5);
    word.scale.setScalar(em);
    // A step back from the middle, where the floor still mirrors sharply.
    word.position.set(0, room.floor + 0.235 * em, -1);
    paints.forEach((mesh, i) => paint(mesh, years[i]!));
  });

  // ---- fingers ----
  const spot = new THREE.Vector3();
  const near = (e: PointerEvent) => {
    const box = canvas.getBoundingClientRect();
    const [x, y] = [e.clientX - box.left, e.clientY - box.top];
    let best: { letter: (typeof letters)[number]; far: number } | null = null;
    for (const letter of letters) {
      letter.root.getWorldPosition(spot);
      spot.y += 0.32 * em;
      const deep = 13 / (13 - spot.z);
      spot.project(room.camera);
      const dx = Math.abs(((spot.x + 1) / 2) * box.width - x) / (view.px * em * deep);
      const dy = Math.abs(((1 - spot.y) / 2) * box.height - y) / (view.px * em * deep);
      if (dx < letter.wide / 2 + 0.03 && dy < 0.52 && (!best || dx < best.far)) best = { letter, far: dx };
    }
    return best?.letter ?? null;
  };
  let held: { letter: (typeof letters)[number]; id: number; x: number; y: number; yaw: number; axis: boolean } | null = null;
  const flick = new Flick();
  const shove = (letter: (typeof letters)[number], yaw: number, pitch: number, push: number) => {
    const i = letters.indexOf(letter);
    letters.forEach((other, k) => {
      const share = 0.24 ** Math.abs(k - i);
      other.yaw.v += yaw * share;
      other.pitch.v += pitch * share;
      other.push.v += push * share;
    });
  };
  const onDown = (e: PointerEvent) => {
    if (e.button || !e.isPrimary) return;
    const letter = near(e);
    if (!letter) return;
    held = { letter, id: e.pointerId, x: e.clientX, y: e.clientY, yaw: letter.yaw.x, axis: false };
    flick.add(e);
  };
  const onMove = (e: PointerEvent) => {
    if (e.pointerType === "mouse" && !held) pin.style.cursor = near(e) ? "grab" : "";
    if (!held || e.pointerId !== held.id) return;
    flick.add(e);
    if (!held.axis) {
      if (Math.abs(e.clientX - held.x) < 6) return;
      held.axis = true;
      held.x = e.clientX;
      held.yaw = held.letter.yaw.x;
      pin.setPointerCapture(e.pointerId);
      pin.style.cursor = "grabbing";
    }
    const to = held.yaw + ((e.clientX - held.x) / (view.px * em)) * 2.6;
    held.letter.yaw.v = 0;
    held.letter.yaw.x = held.letter.yaw.to = to;
  };
  const onUp = (e: PointerEvent) => {
    if (!held || e.pointerId !== held.id) return;
    const { letter, axis } = held;
    held = null;
    pin.style.cursor = "";
    const speed = flick.speed(e.timeStamp);
    if (axis) {
      const spin = clamp((speed.x / (view.px * em)) * 2.6, -26, 26);
      // It comes to rest facing the front, after as many turns as the throw was worth.
      const turns = Math.round((letter.yaw.x + spin * 0.16) / (2 * Math.PI)) * 2 * Math.PI;
      letter.yaw.to = turns;
      shove(letter, spin * 0.6, 0, 0);
      onTouch(Math.min(1, Math.abs(spin) / 14));
    } else if (e.type === "pointerup") {
      const side = (e.clientX - canvas.getBoundingClientRect().left) / view.W - 0.5;
      shove(letter, side > 0 ? 5 : -5, -4.5, -5);
      onTouch(0.5);
    }
  };
  pin.addEventListener("pointerdown", onDown);
  pin.addEventListener("pointermove", onMove);
  pin.addEventListener("pointerup", onUp);
  pin.addEventListener("pointercancel", onUp);

  // ---- every frame ----
  const at = new Spring(still ? 1 : 0, { response: 0.32, damping: 1 });
  const where = () => {
    const box = track.getBoundingClientRect();
    return clamp(-box.top / Math.max(1, box.height - pin.offsetHeight), 0, 1);
  };
  if (!still) at.set(where());
  let told = -1;
  const steel = new THREE.Color("#8fa6c6");
  const ember = new THREE.Color("#ff7a26");
  const amber = new THREE.Color("#e0912c");
  const ice = new THREE.Color("#7fa6dc");
  const lamp = new THREE.Color("#ffbf70");
  const stop = room.each((dt, t) => {
    if (!still) {
      at.to = where();
      at.step(dt || 1e-6);
    }
    const p = at.x;
    const turn = part(p, 0.1, 0.42) * Math.PI;
    const day = smoothstep(p, 0.46, 0.84);
    if (told !== stepAt(p)) onStep((told = stepAt(p)));

    // Low and cold, darker still while nobody can read the name, then everything comes on.
    const dip = Math.sin(clamp((p - 0.1) / 0.5, 0, 1) * Math.PI);
    room.light(COLD, GOLD, day, lerp(0.5, 1.12, day) * (1 - 0.35 * dip));
    room.rim.color.copy(ember);
    room.rim.intensity = lerp(170, 420, day);
    room.fill.intensity = lerp(0.18, 0.4, day);
    beam.color.lerpColors(ice, lamp, day);
    beam.intensity = lerp(34, 104, day) * (1 - 0.8 * dip);
    scene.environmentIntensity = lerp(0.1, 0.3, day);

    // The camera comes in while the word turns and stands back for the result.
    const close = Math.sin(clamp((p - 0.08) / 0.72, 0, 1) * Math.PI);
    room.camera.position.z -= close * (view.wide ? 0.9 : 0.4);
    room.camera.position.y += close * 0.5 - (1 - day) * 0.22;
    room.camera.lookAt(0, 0, 0);

    const look = room.look.x.x;
    word.rotation.y = look * 0.07;
    for (const l of letters) {
      const own = part(p, 0.47 + l.seat * 0.036, 0.17);
      const mid = (l.x0 + l.x1) / 2;
      const arm = (l.x0 - l.x1) / 2;
      l.yaw.step(dt || 1e-6);
      l.pitch.step(dt || 1e-6);
      l.push.step(dt || 1e-6);
      // Turned a whole number of times is the same as not turned.
      if (!held && Math.abs(l.yaw.x - l.yaw.to) < 0.002 && Math.abs(l.yaw.v) < 0.01) l.yaw.set(0);
      const idle = still ? 0 : Math.sin(t * 0.9 + l.seat * 0.8) * 0.012;
      l.root.position.set(mid + arm * Math.cos(turn), Math.sin(own * Math.PI) * 0.05 + idle, -arm * Math.sin(turn) * 0.94 + Math.sin(own * Math.PI) * 0.16 + l.push.x * 0.12);
      l.root.rotation.set(l.pitch.x * 0.12, turn + own * Math.PI + l.yaw.x + idle * 0.9, 0);
      // Seen exactly from the side a capital and a small letter are the same bar of metal. That is where they change.
      const after = own > 0.5;
      if (l.last !== l.first) {
        l.first.visible = !after;
        l.last.visible = after;
        const half = Math.sqrt(l.grow);
        l.first.scale.setScalar(lerp(1, half, clamp(own * 2, 0, 1)));
        l.last.scale.setScalar(lerp(1 / half, 1, clamp(own * 2 - 1, 0, 1)));
      }
      const gold = smoothstep(own, 0.3, 0.75);
      l.face.color.lerpColors(STEEL, BRASS, gold);
      l.side.color.lerpColors(STEEL_EDGE, BRASS_EDGE, gold);
      l.face.envMapIntensity = lerp(0.62, 1.18, gold) * (1 - 0.25 * dip * (1 - gold));
      l.side.envMapIntensity = lerp(0.8, 1.35, gold);
      // The strips behind the camera slide over the faces when the visitor moves.
      l.face.envMapRotation.set(0, look * 0.5 + (still ? 0 : Math.sin(t * 0.22) * 0.1), 0);
      l.side.envMapRotation.copy(l.face.envMapRotation);
    }

    const [before, between, now] = paints;
    before!.material.color.copy(steel);
    before!.material.opacity = (1 - smoothstep(p, 0.2, 0.32)) * 0.62;
    before!.visible = before!.material.opacity > 0.01;
    // The lamps are down in the middle, so this year brings a little light of its own.
    between!.material.color.copy(steel);
    between!.material.emissive.copy(steel);
    between!.material.emissiveIntensity = 0.16;
    between!.material.opacity = smoothstep(p, 0.26, 0.38) * (1 - smoothstep(p, 0.54, 0.66)) * 0.7;
    between!.visible = between!.material.opacity > 0.01;
    now!.material.color.copy(amber);
    now!.material.opacity = smoothstep(p, 0.6, 0.84) * (view.wide ? 0.42 : 0.28);
    now!.visible = now!.material.opacity > 0.01;
  });
  // Cut to size first, then warm up: the other way round, everything is new again.
  room.resize();
  await room.warm().catch(() => {});
  if (!still) room.start();

  return {
    destroy() {
      stop();
      pin.removeEventListener("pointerdown", onDown);
      pin.removeEventListener("pointermove", onMove);
      pin.removeEventListener("pointerup", onUp);
      pin.removeEventListener("pointercancel", onUp);
      for (const { material } of paints) material.map?.dispose();
      // The word still holds one of each pair out of sight, and the room only frees what it can find.
      for (const geometry of cut.values()) geometry.dispose();
      grain.dispose();
      env.dispose();
      room.destroy();
    },
  };
}
