import * as THREE from "three";
import { slab } from "@/components/head/glass";
import { sfx } from "@/components/head/sfx";
import type { Both, Lang } from "@/content/both";
import { feels, Flick, Spring } from "@/lib/spring";
import { tick } from "@/lib/use-media";
import { rounded } from "./block";
import { openRoom } from "./room";

const { clamp, lerp, smoothstep } = THREE.MathUtils;

export type Load = { name: Both; credits: number; semester: number };
type Side = 0 | 1;

type Options = {
  canvas: HTMLCanvasElement;
  /** Takes the pointer. The canvas lies under the words. */
  pin: HTMLElement;
  /** The words on the opening screen, so the instrument knows how much room they leave. */
  words: { title: HTMLElement; lead: HTMLElement };
  loads: { ai: Load[]; cs: Load[] };
  credits: Both;
  lang: Lang;
  still: boolean;
  /** Someone has touched a weight. */
  onPick: (load: Load | null, side: Side) => void;
};

export type Scale = Awaited<ReturnType<typeof mountScale>>;

/** Height of one credit in a weight. A pile is as tall as its credits, so the two piles can be compared by eye. */
const CREDIT = 0.056;
const DISC = 0.47;
const FLOOR = { wide: -1.95, tall: -2.28 };
const GRAVITY = 15;
/** How long a weight that was thrown stays away. */
const AWAY = 1.9;

/** Points on a lathe, with every corner broken by a small radius so it catches a line of light. */
function turned(profile: [r: number, y: number, round?: number][], around = 96) {
  const out: THREE.Vector2[] = [];
  profile.forEach(([r, y, round = 0.012], i) => {
    const at = new THREE.Vector2(r, y);
    const before = profile[i - 1];
    const after = profile[i + 1];
    if (!before || !after || !round) return void out.push(at);
    const a = new THREE.Vector2(before[0], before[1]).sub(at);
    const b = new THREE.Vector2(after[0], after[1]).sub(at);
    const cut = Math.min(round, a.length() * 0.45, b.length() * 0.45);
    a.setLength(cut);
    b.setLength(cut);
    // One extra point just outside the corner keeps the flat next to it flat.
    out.push(at.clone().addScaledVector(a, 1.08));
    for (let k = 0; k <= 5; k++) {
      const t = k / 5;
      out.push(at.clone().addScaledVector(a, (1 - t) ** 2).addScaledVector(b, t ** 2));
    }
    out.push(at.clone().addScaledVector(b, 1.08));
  });
  const g = new THREE.LatheGeometry(out, around);
  // The seam goes to the back.
  return g.rotateY(Math.PI);
}

/** Wraps the engraving around the straight side of a turned part and leaves everything above and below it blank. */
function wrapSide(g: THREE.BufferGeometry, from: number, to: number) {
  const [p, uv] = [g.attributes.position!, g.attributes.uv!];
  for (let i = 0; i < p.count; i++) uv.setY(i, (p.getY(i) - from) / (to - from));
  return g;
}

/** A polygon with soft corners. */
function poly(points: [number, number][], r: number, into: THREE.Path) {
  points.forEach((p, i) => {
    const at = new THREE.Vector2(...p);
    const a = new THREE.Vector2(...points.at(i - 1)!).sub(at);
    const b = new THREE.Vector2(...points[(i + 1) % points.length]!).sub(at);
    a.setLength(Math.min(r, a.length() * 0.45)).add(at);
    b.setLength(Math.min(r, b.length() * 0.45)).add(at);
    if (i) into.lineTo(a.x, a.y);
    else into.moveTo(a.x, a.y);
    into.quadraticCurveTo(at.x, at.y, b.x, b.y);
  });
  into.closePath();
  return into;
}

/** Fine scratches from a brush, all in one direction. */
function brushed() {
  const c = document.createElement("canvas");
  [c.width, c.height] = [512, 512];
  const pen = c.getContext("2d")!;
  pen.fillStyle = "#ececec";
  pen.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 5200; i++) {
    const v = Math.random() < 0.5 ? 120 : 255;
    pen.fillStyle = `rgb(${v} ${v} ${v} / ${0.05 + Math.random() * 0.16})`;
    pen.fillRect(Math.random() * 640 - 128, Math.random() * 512, 40 + Math.random() * 320, 0.6 + Math.random() * 0.9);
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.anisotropy = 8;
  return t;
}

/** What the metal sees: the same soft boxes as the room, hanging in a room of its own colour. */
function reflections(renderer: THREE.WebGLRenderer, deep: string, mid: string) {
  const scene = new THREE.Scene();
  const sky = new THREE.Mesh(
    new THREE.SphereGeometry(20, 32, 16),
    new THREE.ShaderMaterial({
      side: THREE.BackSide,
      uniforms: { low: { value: new THREE.Color(deep) }, high: { value: new THREE.Color(mid) } },
      vertexShader: "varying vec3 p; void main() { p = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
      fragmentShader: "varying vec3 p; uniform vec3 low, high; void main() { gl_FragColor = vec4(mix(low * 0.35, high * 1.15, smoothstep(-0.5, 0.75, p.y)), 1.0); }",
    }),
  );
  scene.add(sky);
  /** `turn` is the angle around the set, 0 behind the camera. A round weight shows twice its own angle. */
  const card = (turn: number, y: number, w: number, h: number, light: number, far = 11) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color().setScalar(light), side: THREE.DoubleSide }));
    const a = (turn * Math.PI) / 180;
    m.position.set(Math.sin(a) * far, y, Math.cos(a) * far);
    m.lookAt(0, 0, 0);
    scene.add(m);
  };
  card(-50, 2.5, 6.4, 13, 5.2);
  card(-24, 2, 0.8, 13, 0.02, 10);
  card(6, 4.5, 6, 6.5, 1.5);
  card(36, 1, 2.6, 13, 0.02);
  card(80, 2, 1.8, 14, 8);
  card(112, 1, 2, 12, 0.02);
  card(-100, 1, 3.4, 13, 0.02);
  card(180, 7.5, 16, 7, 2.6, 8);
  card(0, 12, 12, 7, 5, 0.5);
  const pmrem = new THREE.PMREMGenerator(renderer);
  const map = pmrem.fromScene(scene, 0.01).texture;
  pmrem.dispose();
  scene.traverse((n) => {
    if (!(n instanceof THREE.Mesh)) return;
    n.geometry.dispose();
    (n.material as THREE.Material).dispose();
  });
  return map;
}

type Weight = {
  root: THREE.Group;
  load: Load | null;
  home: Side;
  /** Which pan it is on or over. */
  side: Side;
  credits: number;
  tall: number;
  r: number;
  mode: "off" | "wait" | "pan" | "lift" | "held" | "free" | "back";
  wait: number;
  landed: boolean;
  /** Above the pan while it is over one, in the instrument’s own space otherwise. */
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  lean: Spring;
  turn: number;
  away: number;
  engrave: (lang: Lang) => void;
};

/**
 * A precision balance. Two degrees of 144 credits hold it level. Leave only the compulsory AI courses on the pans,
 * semester by semester, and it goes down on one side.
 */
export async function mountScale({ canvas, pin, words, loads, credits, lang, still, onPick }: Options) {
  const font = getComputedStyle(document.body).fontFamily;
  await Promise.all([document.fonts.load(`500 40px ${font}`), document.fonts.load(`600 40px ${font}`)]);
  const tall = pin.clientWidth / pin.clientHeight < 0.95;
  const floor = tall ? FLOOR.tall : FLOOR.wide;
  const room = openRoom({ canvas, tone: "degree", floor, wall: -4.2, height: 1.15, distance: 13, polish: 0.62 });
  const { scene, view } = room;
  room.key.position.set(-5.2, 7.2, 6.6);
  // A tighter pool of light, so the corners of the set stay deep.
  room.key.angle = 0.42;
  room.key.penumbra = 1;
  room.key.intensity = 560;
  room.fill.intensity = 0.2;

  // ---- metal ----
  const env = reflections(room.renderer, "#02143c", "#1c4cae");
  const grain = brushed();
  // Only two kinds of shader, one with a print and one without: every other kind would keep the first screen waiting.
  const metal = (color: string, roughness: number, extra: THREE.MeshStandardMaterialParameters = {}) =>
    new THREE.MeshStandardMaterial({ color, metalness: 1, roughness, envMap: env, envMapIntensity: 1.25, ...extra });
  const BRASS = "#e2ad52";
  const STEEL = "#dfe5ee";
  const brass = metal(BRASS, 0.2);
  const beamBrass = metal(BRASS, 0.36, { map: grain, bumpMap: grain, bumpScale: 0.3 });
  const steel = metal(STEEL, 0.16);
  const satin = metal("#c3ccd9", 0.3);
  const black = metal("#0b1530", 0.12, { metalness: 0, envMapIntensity: 1.6 });

  const root = new THREE.Group();
  scene.add(root);
  const add = (g: THREE.BufferGeometry, m: THREE.Material, parent: THREE.Object3D = root, x = 0, y = 0, z = 0) => {
    const mesh = new THREE.Mesh(g, m);
    mesh.position.set(x, y, z);
    mesh.castShadow = mesh.receiveShadow = true;
    parent.add(mesh);
    return mesh;
  };

  // ---- the instrument, standing on y = 0 ----
  const L = tall ? 1.06 : 1.82;
  const PIVOT = 3.52;
  const HANG = 2.78;
  const PAN = 0.64;
  /** The lower pan stops just above the base. */
  const MOST = Math.asin(0.36 / L);

  // Base: a heavy lacquered plate with a brass line around it, on three levelling screws.
  const plateW = tall ? 1.36 : 2.3;
  const plate = slab(rounded(plateW, 0.92, 0.1), 0.1, 0.02, 5, 18);
  add(plate.rotateX(-Math.PI / 2), black, root, 0, 0.19, 0);
  add(slab(rounded(plateW + 0.05, 0.97, 0.12), 0.012, 0.008, 4, 18).rotateX(-Math.PI / 2), brass, root, 0, 0.115, 0);
  for (const [x, z] of [[-plateW / 2 + 0.2, 0.3], [plateW / 2 - 0.2, 0.3], [0, -0.34]] as const) add(turned([[0, 0], [0.09, 0], [0.09, 0.06], [0.045, 0.07], [0.045, 0.12]], 48), brass, root, x, 0, z);
  // Column.
  add(turned([[0.27, 0.26], [0.27, 0.3, 0.02], [0.13, 0.36, 0.05], [0.1, 0.46], [0.1, 0.5]]), brass);
  add(turned([[0.072, 0.48], [0.072, PIVOT - 0.36]]), steel);
  add(turned([[0.072, PIVOT - 0.42], [0.115, PIVOT - 0.42], [0.115, PIVOT - 0.34], [0.085, PIVOT - 0.31], [0.085, PIVOT - 0.17], [0, PIVOT - 0.17]]), brass);
  add(new THREE.BoxGeometry(0.26, 0.05, 0.3), steel, root, 0, PIVOT - 0.145, 0);

  // The arc the needle points at. Its ticks are cut into the metal.
  const REACH = 2.34;
  const dial = (() => {
    const half = 0.27;
    const [r0, r1] = [REACH - 0.03, REACH + 0.2];
    const s = new THREE.Shape();
    s.absarc(0, 0, r1, -Math.PI / 2 - half, -Math.PI / 2 + half, false);
    s.absarc(0, 0, r0, -Math.PI / 2 + half, -Math.PI / 2 - half, true);
    s.closePath();
    const c = document.createElement("canvas");
    [c.width, c.height] = [1024, 192];
    const pen = c.getContext("2d")!;
    pen.fillStyle = "#fff";
    pen.fillRect(0, 0, 1024, 192);
    pen.fillStyle = "#0a1a3c";
    for (let i = -10; i <= 10; i++) pen.fillRect(512 + i * 44 - (i % 5 ? 2 : 3.5), 14, i % 5 ? 4 : 7, i % 5 ? 62 : 104);
    const map = new THREE.CanvasTexture(c);
    map.colorSpace = THREE.SRGBColorSpace;
    map.anisotropy = 8;
    const ivory = "#f6ecd2";
    add(slab(s, 0.014, 0.006, 3, 40), metal(ivory, 0.3, { metalness: 0.35 }), root, 0, PIVOT, 0.13);
    // The print lies on a ring of its own, cut into even slices, so the ticks stay straight.
    const g = new THREE.RingGeometry(r0 + 0.004, r1 - 0.004, 60, 1, -Math.PI / 2 - half + 0.002, half * 2 - 0.004);
    const [p, uv] = [g.attributes.position!, g.attributes.uv!];
    for (let i = 0; i < p.count; i++) uv.setXY(i, Math.atan2(p.getX(i), -p.getY(i)) / half / 2 + 0.5, 1 - (Math.hypot(p.getX(i), p.getY(i)) - r0) / (r1 - r0));
    return add(g, metal(ivory, 0.3, { map, bumpMap: map, bumpScale: 0.1, metalness: 0.35 }), root, 0, PIVOT, 0.145);
  })();
  add(new THREE.BoxGeometry(0.1, 0.05, 0.12), brass, root, 0, PIVOT - REACH - 0.08, 0.07);

  // ---- the beam ----
  const beam = new THREE.Group();
  beam.position.set(0, PIVOT, 0);
  root.add(beam);
  {
    const up = (x: number) => 0.05 + 0.17 * (1 - Math.abs(x) / L);
    const down = (x: number) => -0.045 - 0.075 * (1 - Math.abs(x) / L);
    const outline: [number, number][] = [[-L - 0.07, down(L)], [0, down(0)], [L + 0.07, down(L)], [L + 0.07, up(L)], [0, up(0)], [-L - 0.07, up(L)]];
    const s = poly(outline, 0.05, new THREE.Shape()) as THREE.Shape;
    for (const way of [-1, 1])
      for (const [a, b] of [[0.13, 0.4], [0.46, 0.67], [0.73, 0.89]] as const) {
        const rim = 0.034;
        const quad: [number, number][] = [[a * L, down(a * L) + rim], [b * L, down(b * L) + rim], [b * L, up(b * L) - rim], [a * L, up(a * L) - rim]];
        s.holes.push(poly(way < 0 ? quad.map(([x, y]) => [-x, y]) : quad, 0.022, new THREE.Path()));
      }
    add(slab(s, 0.07, 0.012, 4, 6), beamBrass, beam);
    // Knife edges, the boss in the middle and the nuts that trim the beam.
    const knife = (w: number) => {
      const k = new THREE.Shape();
      k.moveTo(-w, w * 0.9);
      k.lineTo(w, w * 0.9);
      k.lineTo(0, -w * 1.5);
      k.closePath();
      return slab(k, 0.24, 0.004, 1, 2);
    };
    add(knife(0.075), steel, beam, 0, 0.0, 0);
    add(new THREE.CylinderGeometry(0.052, 0.052, 0.17, 40).rotateX(Math.PI / 2), brass, beam, 0, 0.1, 0);
    add(new THREE.CylinderGeometry(0.02, 0.02, 0.2, 24).rotateX(Math.PI / 2), steel, beam, 0, 0.1, 0);
    for (const way of [-1, 1]) {
      add(knife(0.045).rotateX(Math.PI), steel, beam, way * L, 0.012, 0);
      add(new THREE.CylinderGeometry(0.014, 0.014, 0.2, 20).rotateZ(Math.PI / 2), steel, beam, way * (L + 0.14), 0.004, 0);
      add(turned([[0, -0.03], [0.05, -0.03], [0.05, 0.03], [0, 0.03]], 40).rotateZ(Math.PI / 2), brass, beam, way * (L + 0.16), 0.004, 0);
    }
    // Needle.
    const thin = new THREE.CylinderGeometry(0.014, 0.004, REACH - 0.02, 16).translate(0, -REACH / 2, 0);
    add(thin, steel, beam, 0, 0, 0.165);
  }

  // ---- pans ----
  const pans = ([-1, 1] as const).map((way) => {
    const hang = new THREE.Group();
    root.add(hang);
    // A bow that leaves room for a tall pile.
    const bow = new THREE.CurvePath<THREE.Vector3>();
    const R = PAN - 0.035;
    const top = -0.1;
    const shoulder = top - 0.5;
    const v = (x: number, y: number) => new THREE.Vector3(x, y, 0);
    bow.add(new THREE.LineCurve3(v(-R, -HANG + 0.05), v(-R, shoulder)));
    bow.add(new THREE.CubicBezierCurve3(v(-R, shoulder), v(-R, top - 0.04), v(-R * 0.72, top), v(0, top)));
    bow.add(new THREE.CubicBezierCurve3(v(0, top), v(R * 0.72, top), v(R, top - 0.04), v(R, shoulder)));
    bow.add(new THREE.LineCurve3(v(R, shoulder), v(R, -HANG + 0.05)));
    add(new THREE.TubeGeometry(bow as unknown as THREE.Curve<THREE.Vector3>, 160, 0.0135, 10), steel, hang);
    add(turned([[0, -0.11], [0.035, -0.11], [0.05, -0.05, 0.02], [0.03, 0.01], [0, 0.03]], 40), brass, hang);
    add(turned([[0, -HANG - 0.05], [0.3, -HANG - 0.05, 0.05], [PAN, -HANG + 0.045], [PAN + 0.012, -HANG + 0.066], [PAN - 0.012, -HANG + 0.066], [0.31, -HANG - 0.022, 0.05], [0, -HANG - 0.022]]), brass, hang);
    add(turned([[0, -HANG - 0.012], [0.5, -HANG - 0.012], [0.5, -HANG], [0, -HANG]]), satin, hang);
    for (const x of [-R, R]) add(new THREE.SphereGeometry(0.026, 20, 12), brass, hang, x, -HANG + 0.055, 0);
    return { way, hang, swing: 0, speed: 0, pile: [] as Weight[] };
  });

  // ---- weights ----
  function engraving(w: number, h: number) {
    const c = document.createElement("canvas");
    [c.width, c.height] = [w, h];
    const map = new THREE.CanvasTexture(c);
    map.colorSpace = THREE.SRGBColorSpace;
    map.anisotropy = 16;
    const bump = new THREE.CanvasTexture(c);
    bump.anisotropy = 8;
    const pen = c.getContext("2d")!;
    const wipe = () => {
      pen.fillStyle = "#fff";
      pen.fillRect(0, 0, w, h);
      // Turning marks run around the weight.
      for (let i = 0; i < h; i += 2) {
        pen.fillStyle = `rgb(0 0 0 / ${Math.random() * 0.05})`;
        pen.fillRect(0, i, w, 1);
      }
      pen.fillStyle = "#2b1a02";
      pen.textAlign = "center";
      pen.textBaseline = "alphabetic";
    };
    return { map, bump, pen, wipe, done: () => void (map.needsUpdate = bump.needsUpdate = true) };
  }
  const fresh = (load: Load | null, home: Side, mesh: THREE.Group, tallness: number, r: number, engrave: Weight["engrave"]): Weight => ({
    root: mesh, load, home, side: home, credits: load?.credits ?? 144, tall: tallness, r, mode: "off", wait: 0, landed: false, x: 0, y: 5, z: 0, vx: 0, vy: 0, lean: new Spring(0, feels.home), turn: 0, away: 0, engrave,
  });

  const disc = (load: Load, home: Side, i: number) => {
    const h = load.credits * CREDIT;
    const cut = engraving(2048, Math.round((2048 * h) / (2 * Math.PI * DISC)));
    const { height } = cut.pen.canvas;
    // The credits, then the name next to them, on two lines when it is long. All of it stays on the side that faces you.
    const engrave = (to: Lang) => {
      cut.wipe();
      const { pen } = cut;
      const n = String(load.credits);
      const big = Math.min(height * 0.8, 150);
      const words = load.name[to].split(" ");
      pen.textAlign = "left";
      pen.font = `600 100px ${font}`;
      const long = (line: string[]) => pen.measureText(line.join(" ")).width / 100;
      const cuts = words.map((_, k) => [words.slice(0, k), words.slice(k)] as const).slice(1);
      const two = cuts.sort((x, y) => Math.max(long(x[0]), long(x[1])) - Math.max(long(y[0]), long(y[1])))[0];
      const lines = two && long(words) > 6.4 ? two : [words];
      const small = Math.min(430 / Math.max(...lines.map((line) => long([...line]))), (height * 0.74) / lines.length, 74);
      const nw = (pen.measureText(n).width / 100) * big;
      const wide = Math.max(...lines.map((line) => long([...line]))) * small;
      const x = 1024 - (nw + 24 + wide) / 2;
      pen.font = `600 ${big}px ${font}`;
      pen.fillText(n, x, height / 2 + big * 0.36);
      pen.font = `600 ${small}px ${font}`;
      lines.forEach((line, k) => pen.fillText(line.join(" "), x + nw + 24, height / 2 + small * (0.34 + (k - (lines.length - 1) / 2) * 1.02)));
      cut.done();
    };
    engrave(lang);
    const skin = metal(home ? STEEL : BRASS, 0.2, { map: cut.map, bumpMap: cut.bump, bumpScale: 0.12 });
    const g = wrapSide(turned([[0, 0], [DISC - 0.03, 0], [DISC, 0.012], [DISC, h - 0.012, 0.02], [DISC - 0.05, h], [DISC - 0.07, h - 0.01], [0, h - 0.01]], 128), 0.012, h - 0.012);
    const group = new THREE.Group();
    add(g, skin, group);
    root.add(group);
    const w = fresh(load, home, group, h, DISC, engrave);
    // Nobody stacks weights perfectly.
    w.turn = Math.sin(i * 1.7) * 0.11;
    return w;
  };
  const block = (home: Side) => {
    const [r, h] = [0.52, 1.02];
    const cut = engraving(2048, Math.round((2048 * (h - 0.1)) / (2 * Math.PI * r)));
    const { height } = cut.pen.canvas;
    const engrave = (to: Lang) => {
      cut.wipe();
      cut.pen.font = `500 ${height * 0.5}px ${font}`;
      if ("letterSpacing" in cut.pen) cut.pen.letterSpacing = `${-0.045 * height * 0.5}px`;
      cut.pen.fillText("144", 1018, height * 0.6);
      if ("letterSpacing" in cut.pen) cut.pen.letterSpacing = "0px";
      cut.pen.font = `500 ${height * 0.14}px ${font}`;
      cut.pen.fillText(credits[to], 1024, height * 0.83);
      cut.done();
    };
    engrave(lang);
    const skin = metal(home ? STEEL : BRASS, 0.17, { map: cut.map, bumpMap: cut.bump, bumpScale: 0.9 });
    const g = wrapSide(turned([[0, 0], [r - 0.04, 0], [r - 0.02, 0.03], [r, 0.05], [r, h - 0.05, 0.03], [r - 0.07, h, 0.03], [0.16, h + 0.03, 0.05], [0.12, h + 0.12, 0.04], [0.13, h + 0.17, 0.03], [0.235, h + 0.23, 0.05], [0.235, h + 0.36, 0.06], [0.15, h + 0.42, 0.04], [0, h + 0.43]], 128), 0.05, h - 0.05);
    const group = new THREE.Group();
    add(g, skin, group);
    root.add(group);
    const w = fresh(null, home, group, h + 0.43, r, engrave);
    w.turn = home ? -0.04 : 0.04;
    return w;
  };

  const whole = [block(0), block(1)];
  const discs = [...loads.ai.map((l, i) => disc(l, 0, i)), ...loads.cs.map((l, i) => disc(l, 1, i))];
  const all = [...whole, ...discs];
  for (const w of all) w.root.visible = false;

  // ---- what lies on the pans ----
  let step = -1;
  function set(next: number, quick = false) {
    if (next === step) return;
    step = next;
    let turnOn = 0;
    for (const w of all) {
      const on = w.load ? next > 0 && w.load.semester <= next : next === 0;
      const isOn = w.mode !== "off" && w.mode !== "lift";
      if (on && !isOn) {
        leave(w);
        w.side = w.home;
        w.mode = "wait";
        w.wait = quick ? 0 : 0.12 + turnOn++ * (w.load ? 0.085 : 0.16);
      } else if (!on && isOn) {
        leave(w);
        w.mode = w.mode === "wait" ? "off" : "lift";
        w.vy = 0.3 + Math.random() * 0.4;
        w.vx = 0;
      }
    }
    if (held && (held.w.mode as string) !== "held") held = null;
    if (still) settleNow();
  }
  /** Takes a weight off whatever it was on. The ones above it drop by themselves. */
  function leave(w: Weight) {
    const { pile } = pans[w.side]!;
    const at = pile.indexOf(w);
    if (at >= 0) {
      pile.splice(at, 1);
      for (const above of pile.slice(at)) above.landed = false;
      // From the pan’s space to the instrument’s.
      w.root.updateMatrix();
      w.x = w.root.position.x;
      w.y = w.root.position.y;
    }
    w.landed = false;
  }
  const load = (side: Side) => pans[side]!.pile.reduce((sum, w) => sum + (w.landed ? w.credits : 0), 0);
  const level = (diff: number) => MOST * Math.tanh(diff / 12);

  let angle = 0;
  let speed = 0;
  /** Reduced motion: straight to the end. */
  function settleNow() {
    for (const w of all) {
      if (w.mode === "wait") {
        const { pile } = pans[w.side]!;
        w.y = pile.reduce((sum, p) => sum + p.tall, 0);
        w.mode = "pan";
        w.landed = true;
        pile.push(w);
      } else if (w.mode === "lift") w.mode = "off";
    }
    angle = level(load(0) - load(1));
    speed = 0;
    room.draw();
  }

  // ---- where it stands ----
  /** 0 on the opening screen, next to the words. 1 in the middle of its own screen. */
  let stage = 0;
  const from = { x: 0, y: floor, s: 1 };
  const to = { x: 0, y: floor, s: 1 };
  room.fit(() => {
    // Offsets, because the words may still be sliding in.
    const right = Math.max(words.title.offsetLeft + words.title.offsetWidth, words.lead.offsetLeft + words.lead.offsetWidth);
    const bottom = words.lead.offsetTop + words.lead.offsetHeight;
    const span = 2 * L + 2 * PAN + 0.1;
    const height = PIVOT + 0.25;
    // The floor lies a little lower than where things stand on it, seen from above.
    if (view.wide) {
      const free = view.W - right - 36;
      from.s = Math.min((free / view.px) * 0.94 / span, 1.08);
      from.x = (right + 36 + free * 0.48 - view.W / 2) / view.px;
      to.s = Math.min((view.w * 0.56) / span, 1.12);
      to.x = 0;
    } else {
      const free = view.H / 2 - (bottom + 14) - floor * view.px;
      from.s = Math.min((view.w * 0.93) / span, free / view.px / height);
      from.x = to.x = 0;
      // Under the longest line of words, also on a short phone. The beam needs a little more when it tips.
      const say = pin.querySelector<HTMLElement>(".weigh-say")!;
      const under = view.H / 2 - (say.offsetTop + say.offsetHeight) - floor * view.px;
      to.s = Math.min((view.w * 0.95) / span, 0.86, under / view.px / (height + 0.2));
    }
    from.s = Math.max(from.s, 0.4);
  });

  // ---- hands ----
  const ray = new THREE.Raycaster();
  const at = new THREE.Vector2();
  const spot = new THREE.Vector3();
  const plane = new THREE.Plane(new THREE.Vector3(0, 0, 1), 0);
  let held: { w: Weight; id: number; dx: number; dy: number; tx: number; ty: number; moved: boolean; x0: number; y0: number; flick: Flick } | null = null;
  const aim = (e: PointerEvent) => {
    const box = canvas.getBoundingClientRect();
    at.set(((e.clientX - box.left) / box.width) * 2 - 1, 1 - ((e.clientY - box.top) / box.height) * 2);
    ray.setFromCamera(at, room.camera);
  };
  const under = (e: PointerEvent) => {
    aim(e);
    const hit = ray.intersectObjects(all.filter((w) => w.root.visible && w.mode !== "lift").map((w) => w.root), true)[0];
    return hit ? all.find((w) => w.root === hit.object.parent)! : null;
  };
  /** The pointer in the instrument’s own space, at the depth of the pans. */
  const reach = (e: PointerEvent) => {
    aim(e);
    ray.ray.intersectPlane(plane, spot);
    return root.worldToLocal(spot);
  };
  const onDown = (e: PointerEvent) => {
    if (held || !e.isPrimary || e.button || (e.target as Element).closest("button, a")) return;
    const w = under(e);
    if (!w) return onPick(null, 0);
    onPick(w.load, w.home);
    const p = reach(e);
    held = { w, id: e.pointerId, dx: p.x - w.root.position.x, dy: p.y - w.root.position.y, tx: p.x, ty: p.y, moved: false, x0: e.clientX, y0: e.clientY, flick: new Flick() };
    held.flick.add(e);
    // A tap alone gives the pan a little push.
    speed += (w.home ? -1 : 1) * 0.35;
    sfx.tick(w.credits / 8);
  };
  const onMove = (e: PointerEvent) => {
    if (!held) {
      if (e.pointerType === "mouse" && room.pointer.inside) pin.style.cursor = (e.target as Element).closest("button, a, h1, p") ? "" : under(e) ? "grab" : "";
      return;
    }
    if (e.pointerId !== held.id) return;
    held.flick.add(e);
    if (!held.moved) {
      if (Math.hypot(e.clientX - held.x0, e.clientY - held.y0) < 6) return;
      held.moved = true;
      pin.setPointerCapture(e.pointerId);
      pin.style.cursor = "grabbing";
      leave(held.w);
      held.w.mode = "held";
      tick();
      sfx.grab();
    }
    const p = reach(e);
    held.tx = p.x - held.dx;
    held.ty = p.y - held.dy;
  };
  const onUp = (e: PointerEvent) => {
    if (!held || e.pointerId !== held.id) return;
    const { w, moved, flick } = held;
    held = null;
    pin.style.cursor = "";
    if (!moved || w.mode !== "held") return;
    const v = flick.speed(e.timeStamp);
    const k = 1 / (view.px * root.scale.x);
    w.vx = clamp(v.x * k, -9, 9);
    w.vy = clamp(-v.y * k, -9, 9);
    w.mode = "free";
    w.away = 0;
    if (Math.hypot(w.vx, w.vy) > 3.4) sfx.throw();
  };
  pin.addEventListener("pointerdown", onDown);
  pin.addEventListener("pointermove", onMove);
  pin.addEventListener("pointerup", onUp);
  pin.addEventListener("pointercancel", onUp);

  // ---- every frame ----
  function land(w: Weight, hit: number) {
    if (hit < 0.4) return;
    speed += (w.side ? -1 : 1) * Math.min(w.credits, 20) * hit * 0.0062;
    pans[w.side]!.speed += (Math.random() - 0.5) * hit * 0.02;
    if (hit > 1.2) {
      if (w.load) sfx.tick(clamp(1 - w.credits / 8, 0, 1));
      else sfx.bonk(0.4);
      if (w.landed) tick();
    }
  }
  function move(dt: number) {
    // The beam: gravity pulls it towards its balance, and it swings past a few times on the way.
    const goal = level(load(0) - load(1));
    const was = speed;
    speed += (-(angle - goal) * 15.5 - speed * 1.15) * dt;
    angle += speed * dt;
    const stop = MOST * 1.06;
    if (Math.abs(angle) > stop) {
      angle = Math.sign(angle) * stop;
      if (Math.abs(speed) > 0.12) sfx.bonk(Math.min(0.5, Math.abs(speed)));
      speed *= -0.34;
    }
    const jolt = (speed - was) / dt;
    for (const pan of pans) {
      pan.speed += (-pan.swing * 7 - pan.speed * 1.9 - clamp(jolt, -4, 4) * 0.03) * dt;
      pan.swing += pan.speed * dt;
      let top = 0;
      for (const w of pan.pile) {
        if (w.mode === "pan") {
          w.vy -= GRAVITY * dt;
          w.y += w.vy * dt;
          // Weights are put in from the front, under the bow, never through the beam.
          w.z += (smoothstep(w.y - top, 0.02, 0.9) * 0.95 - w.z) * (1 - Math.exp(-dt * 22));
          if (w.y <= top) {
            const hit = -w.vy;
            w.y = top;
            w.landed = true;
            land(w, hit);
            w.vy = hit > 1.4 ? hit * 0.16 : 0;
          }
        }
        top = Math.max(top, w.y + w.tall);
      }
    }
    for (const w of all) {
      w.lean.to = 0;
      if (w.mode === "wait") {
        w.wait -= dt;
        if (w.wait > 0) continue;
        const { pile } = pans[w.side]!;
        const top = pile.reduce((most, p) => Math.max(most, p.y + p.tall), 0);
        w.mode = "pan";
        w.x = 0;
        w.z = 0.95;
        w.y = Math.max(top + 0.5, (tall ? 4.9 : 3.9) / Math.max(0.6, root.scale.x));
        w.vy = -3.2;
        w.landed = false;
        w.lean.set((Math.random() - 0.5) * 0.16);
        pile.push(w);
      } else if (w.mode === "lift") {
        // Out to the front first, then up.
        w.z += (1 - w.z) * (1 - Math.exp(-dt * 13));
        if (w.z > 0.55) w.vy += 30 * dt;
        w.y += w.vy * dt;
        if (w.y > 9) w.mode = "off";
      } else if (w.mode === "held" && held) {
        const k = 1 - Math.exp(-dt * 24);
        const ox = w.x;
        w.x += (held.tx - w.x) * k;
        w.y += (Math.max(held.ty, 0.02) - w.y) * k;
        w.z += (0.75 - w.z) * (1 - Math.exp(-dt * 12));
        w.lean.to = clamp(((ox - w.x) / Math.max(dt, 1e-3)) * 0.09, -0.6, 0.6);
      } else if (w.mode === "free") {
        w.away += dt;
        const before = w.y;
        w.vy -= GRAVITY * dt;
        w.x += w.vx * dt;
        w.y += w.vy * dt;
        // Over a pan: it lands there, whichever side that is.
        for (const side of [0, 1] as const) {
          const [hx, hy] = hook(side);
          const deck = hy - HANG + pans[side]!.pile.reduce((sum, p) => sum + p.tall, 0);
          if (Math.abs(w.x - hx) < PAN * 0.8 && w.vy < 0 && before >= deck - 0.05 && w.y < deck + 0.02) {
            w.side = side;
            w.y -= hy - HANG;
            w.x = clamp(w.x - hx, -0.07, 0.07);
            w.mode = "pan";
            w.away = 0;
            pans[side]!.pile.push(w);
            break;
          }
        }
        if (w.mode !== "free") continue;
        if (w.y < 0.01) {
          w.y = 0.01;
          if (w.vy < -0.6) sfx.bonk(Math.min(0.5, -w.vy * 0.06));
          w.vy = w.vy < -0.9 ? -w.vy * 0.28 : 0;
          w.vx *= Math.exp(-dt * 60 * 0.09);
        }
        const wall = view.w / 2 / root.scale.x - Math.abs(root.position.x) / root.scale.x - w.r;
        if (Math.abs(w.x) > wall) {
          w.x = Math.sign(w.x) * wall;
          w.vx *= -0.5;
        }
        w.lean.to = clamp(-w.vx * 0.05, -0.4, 0.4) * (w.y > 0.05 ? 1 : 0);
        if (w.away > AWAY) {
          w.mode = "back";
          w.vy = 2.4;
        }
      } else if (w.mode === "back") {
        // Up and over, then down onto its own pile.
        const [hx, hy] = hook(w.home);
        const goalY = hy - HANG + pans[w.home]!.pile.reduce((sum, p) => sum + p.tall, 0) + 0.45;
        w.vx += ((hx - w.x) * 60 - w.vx * 13) * dt;
        w.vy += ((goalY - w.y) * 60 - w.vy * 13) * dt;
        w.x += w.vx * dt;
        w.y += w.vy * dt;
        w.z += (0.95 - w.z) * (1 - Math.exp(-dt * 10));
        w.lean.to = clamp(-w.vx * 0.07, -0.35, 0.35);
        if (Math.abs(hx - w.x) < 0.04 && Math.abs(goalY - w.y) < 0.12) {
          w.side = w.home;
          w.y -= hy - HANG;
          w.x = 0;
          w.vy = -1;
          w.mode = "pan";
          pans[w.home]!.pile.push(w);
        }
      } else if (w.mode === "pan" && w.side !== w.home) {
        w.away += dt;
        if (w.away > AWAY) {
          leave(w);
          w.mode = "back";
          w.vx = 0;
          w.vy = 2;
        }
      }
    }
  }
  /** Where a pan hangs, in the instrument’s space. */
  function hook(side: Side): [number, number] {
    const x = side ? L : -L;
    return [x * Math.cos(angle), PIVOT + x * Math.sin(angle)];
  }

  const unsub = room.each((dt) => {
    if (dt && !still) {
      // Small steps, so a heavy landing never passes through a pan.
      const n = Math.max(1, Math.ceil(dt / (1 / 120)));
      for (let i = 0; i < n; i++) move(dt / n);
    }
    const s = smoothstep(stage, 0, 1);
    root.scale.setScalar(lerp(from.s, to.s, s));
    root.position.set(lerp(from.x, to.x, s), floor, 0);
    beam.rotation.z = angle;
    pans.forEach((pan, i) => {
      const [x, y] = hook(i as Side);
      pan.hang.position.set(x, y, 0);
      pan.hang.rotation.z = pan.swing;
    });
    for (const w of all) {
      w.root.visible = w.mode !== "off" && w.mode !== "wait";
      if (!w.root.visible) continue;
      w.lean.step(dt || 1e-6);
      if (w.mode === "pan") {
        const pan = pans[w.side]!;
        const [hx, hy] = hook(w.side);
        const deep = HANG - w.y;
        w.root.position.set(hx + w.x * Math.cos(pan.swing) + deep * Math.sin(pan.swing), hy + w.x * Math.sin(pan.swing) - deep * Math.cos(pan.swing), w.z);
        w.root.rotation.set(0, w.turn, pan.swing + (w.landed ? 0 : w.lean.x));
      } else {
        w.root.position.set(w.x, w.y, w.z);
        w.root.rotation.set(0, w.turn, w.lean.x);
      }
    }
  });

  set(still ? 6 : 0);
  // Cut to size first, then warm up: the other way round, everything is new again.
  room.resize();
  await room.warm().catch(() => {});
  if (!still) room.start();

  return {
    set,
    /** 0 beside the words, 1 on its own. */
    place(p: number) {
      stage = clamp(p, 0, 1);
      if (still) room.draw();
    },
    speak(next: Lang) {
      for (const w of all) w.engrave(next);
      if (still) room.draw();
    },
    fit: room.resize,
    destroy() {
      unsub();
      pin.removeEventListener("pointerdown", onDown);
      pin.removeEventListener("pointermove", onMove);
      pin.removeEventListener("pointerup", onUp);
      pin.removeEventListener("pointercancel", onUp);
      for (const w of all)
        w.root.traverse((n) => {
          if (n instanceof THREE.Mesh) (n.material as THREE.MeshStandardMaterial).map?.dispose();
        });
      grain.dispose();
      env.dispose();
      (dial.material as THREE.MeshStandardMaterial).map?.dispose();
      room.destroy();
    },
  };
}
