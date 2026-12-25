import * as THREE from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { Figure, artMaterial, canvasTexture, dotMaterial, raster, type Cast } from "./art";
import { pill, ringSlice, slab, type GlassLook } from "./glass";

const TAU = Math.PI * 2;
/** Meshes on this layer are drawn after the picture behind them is finished. */
export const GLASS = 1;

export type Beat = {
  t: number;
  /** Held, hovered or open. */
  awake: boolean;
  held: boolean;
  /** 0 to 1 and back, after a poke. */
  burst: number;
  /** Direction to whatever deserves a look, each -1 to 1. */
  look: { x: number; y: number };
};

export type Thing = {
  root: THREE.Group;
  act: (beat: Beat) => void;
  /** Sheets that fall apart when seen from the side only tilt. */
  flat?: boolean;
  /** Sharpness changes with the layout. */
  draw?: (pixelsPerUnit: number) => Promise<unknown>;
  shadow: [width: number, height: number];
  /** How much larger it gets when it opens up. */
  reach?: number;
  /** Looks this object switches to later; compiled up front so the switch never stutters. */
  warm?: THREE.Mesh[];
  destroy?: () => void;
};

export type Kit = {
  /** The first screen bends its own finished picture; the studio uses physical glass. */
  glass: (look: GlassLook) => THREE.Material;
  /** Only the first screen draws glass after everything else and has to compare depths itself. */
  depth?: THREE.IUniform;
  font: string;
  still: boolean;
  casts: { dugong: Cast; handy: Cast };
};

const gold = () => new THREE.MeshStandardMaterial({ color: "#FFD27A", metalness: 1, roughness: 0.2 });
const steel = () => new THREE.MeshStandardMaterial({ color: "#C9CCD2", metalness: 1, roughness: 0.2 });

function glass(geometry: THREE.BufferGeometry, material: THREE.Material) {
  const m = new THREE.Mesh(geometry, material);
  m.layers.set(GLASS);
  return m;
}

/** Crisp lettering that sits on glass. */
function letters(kit: Kit, text: string, size: number, color = "#fff") {
  const px = 220;
  const canvas = document.createElement("canvas");
  const c = canvas.getContext("2d")!;
  const lines = text.split("\n");
  c.font = `600 ${px}px ${kit.font}`;
  const w = Math.max(...lines.map((l) => c.measureText(l).width)) + 24;
  canvas.width = Math.ceil(w);
  canvas.height = Math.ceil(lines.length * px * 1.02 + px * 0.3);
  c.font = `600 ${px}px ${kit.font}`;
  c.fillStyle = color;
  c.textAlign = "center";
  c.textBaseline = "middle";
  lines.forEach((l, i) => c.fillText(l, canvas.width / 2, canvas.height / 2 + (i - (lines.length - 1) / 2) * px * 1.02));
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry((canvas.width / px) * size, (canvas.height / px) * size), artMaterial(canvasTexture(canvas), 1, kit.depth));
  mesh.layers.set(GLASS);
  return mesh;
}

/* ---------- PutaranFile: the ring, cut from violet glass ---------- */

export function putaranfile(kit: Kit): Thing {
  const root = new THREE.Group();
  const names = ["Hapus\nlatar", "Kompres", "PNG", "WEBP", "PDF"];
  const slices = names.map((name, i) => {
    const mid = Math.PI / 2 - (i * TAU) / 5;
    const g = new THREE.Group();
    g.add(glass(ringSlice(mid, TAU / 10, 0.28, 0.69, 0.02, 0.13), kit.glass({ tint: "#7440FF", body: 0.4, milk: 0.5, thick: 0.62, prism: 0.34, shine: 1.15 })));
    const label = letters(kit, name, name.length > 5 ? 0.07 : 0.112);
    label.position.set(Math.cos(mid) * 0.485, Math.sin(mid) * 0.485, 0.14);
    g.add(label);
    root.add(g);
    return { g, x: Math.cos(mid), y: Math.sin(mid) };
  });
  return {
    root,
    shadow: [1.3, 1.3],
    reach: 1.34,
    act({ t, awake, burst }) {
      slices.forEach(({ g, x, y }, i) => {
        const push = (awake ? Math.max(0, Math.sin(t * 3 - (i * TAU) / 5)) * 0.05 : 0) + burst * 0.26;
        g.position.set(x * push, y * push, 0);
      });
    },
  };
}

/* ---------- Lumi Lite: a pill of dark liquid glass with two pixel eyes ---------- */

export function lumi(kit: Kit): Thing {
  const root = new THREE.Group();
  const w = 1.34;
  const r = 0.29;
  root.add(glass(pill(w, r, 0.2), kit.glass({ tint: "#07070D", body: 0.9, milk: 0.8, thick: 0.9, prism: 0.3, shine: 0.62 })));
  // The same five pixels per eye as the app draws.
  const u = 0.07;
  const cells = [[0, 0], [1, 0], [1, 1], [2, 1], [3, 1]] as const;
  const eyes = [-1, 1].map((s) => {
    const g = new THREE.Group();
    for (const [c, l] of cells) {
      const px = new THREE.Mesh(new THREE.PlaneGeometry(u * 0.96, u * 0.96), dotMaterial("#ffffff", kit.depth));
      px.position.set(s * (1.5 - c) * u, (0.5 - l) * u, 0);
      px.layers.set(GLASS);
      g.add(px);
    }
    g.position.set(s * 0.27, 0.01, 0.205);
    root.add(g);
    return { g, x: s * 0.27 };
  });
  return {
    root,
    shadow: [1.36, 0.6],
    act({ t, burst, look }) {
      const shut = t % 3.4 < 0.12 || (burst > 0 && Math.sin(burst * 24) > 0.3);
      for (const { g, x } of eyes) {
        g.position.x += (x + look.x * 0.07 - g.position.x) * 0.16;
        g.position.y += (0.01 + look.y * 0.05 - g.position.y) * 0.16;
        g.scale.y = shut ? 0.22 : 1;
      }
    },
  };
}

/* ---------- titiket: a block of cinema seats, one of them yours ---------- */

export function titiket(): Thing {
  const root = new THREE.Group();
  const model = new THREE.Group();
  root.add(model);
  const seat = mergeGeometries([
    new RoundedBoxGeometry(0.084, 0.034, 0.078, 3, 0.014).translate(0, 0.03, 0.014),
    new RoundedBoxGeometry(0.084, 0.108, 0.026, 3, 0.012).rotateX(-0.16).translate(0, 0.075, -0.035),
  ])!;
  const spots: THREE.Matrix4[] = [];
  const at = new THREE.Object3D();
  const step = new THREE.MeshStandardMaterial({ color: "#F6F6F2", roughness: 0.55 });
  const rows = 6;
  for (let row = 0; row < rows; row++) {
    const r = 0.6 + row * 0.135;
    const y = row * 0.066;
    const spread = 0.74 - row * 0.012;
    const count = Math.floor((2 * spread * r) / 0.101);
    for (let k = 0; k < count; k++) {
      // An aisle down the middle.
      const a = ((k - (count - 1) / 2) / count) * 2 * spread;
      if (count % 2 && k === (count - 1) / 2) continue;
      at.position.set(Math.sin(a) * r, y, -Math.cos(a) * r);
      at.rotation.y = -a;
      at.updateMatrix();
      spots.push(at.matrix.clone());
    }
    const arc = new THREE.Shape();
    const s = spread + 0.035;
    arc.absarc(0, 0, r + 0.066, Math.PI / 2 - s, Math.PI / 2 + s, false);
    arc.absarc(0, 0, r - 0.069, Math.PI / 2 + s, Math.PI / 2 - s, true);
    arc.closePath();
    const tier = new THREE.Mesh(slab(arc, y + 0.05, 0.005, 2, 40), step);
    tier.rotation.x = -Math.PI / 2;
    tier.position.y = (y - 0.05) / 2;
    model.add(tier);
  }
  const seats = new THREE.InstancedMesh(seat, new THREE.MeshPhysicalMaterial({ color: "#fff", roughness: 0.42, clearcoat: 0.35, clearcoatRoughness: 0.3 }), spots.length);
  const teal = new THREE.Color("#0FA595");
  const deep = new THREE.Color("#0B8478");
  const yours = new THREE.Color("#FFC400");
  spots.forEach((m, i) => {
    seats.setMatrixAt(i, m);
    seats.setColorAt(i, i % 7 === 3 ? deep : teal);
  });
  model.add(seats);
  model.position.set(0, -0.17, 0.92);
  root.rotation.order = "YXZ";
  const tilt = new THREE.Group();
  tilt.add(model);
  tilt.rotation.x = 0.62;
  root.add(tilt);
  tilt.traverse((n) => {
    if (n instanceof THREE.Mesh) n.castShadow = n.receiveShadow = true;
  });
  let mine = -1;
  const lift = new THREE.Matrix4();
  return {
    root,
    shadow: [1.5, 0.95],
    act({ t, awake, burst }) {
      const next = Math.floor(t / (awake ? 0.55 : 1.8)) * 17 % spots.length;
      if (next !== mine) {
        if (mine >= 0) {
          seats.setColorAt(mine, mine % 7 === 3 ? deep : teal);
          seats.setMatrixAt(mine, spots[mine]!);
        }
        mine = next;
        seats.setColorAt(mine, yours);
        seats.instanceColor!.needsUpdate = true;
      }
      seats.setMatrixAt(mine, lift.makeTranslation(0, 0.035, 0).multiply(spots[mine]!));
      seats.instanceMatrix.needsUpdate = true;
      tilt.rotation.x = 0.62 + burst * 0.5;
      tilt.rotation.y = burst * 0.5;
    },
  };
}

/* ---------- acrylic charms: the original artwork inside a clear plate ---------- */

function charm(kit: Kit, cast: Cast, unit: number) {
  const root = new THREE.Group();
  const c = cast.size / 2;
  const shape = new THREE.Shape(cast.outline!.map(([x, y]) => new THREE.Vector2((x - c) * unit, (c - y) * unit)));
  const [hx, hy, hr] = cast.hole!;
  const hole = new THREE.Vector2((hx - c) * unit, (c - hy) * unit);
  shape.holes.push(new THREE.Path().absarc(hole.x, hole.y, hr * unit, 0, TAU, true));
  const plate = glass(slab(shape, 0.05, 0.02, 5, 20), kit.glass({ tint: "#F4FBFF", body: 0.2, thick: 0.3, prism: 0.16, shine: 0.55 }));
  // White board under the print, the way real charms are cut.
  const board = new THREE.Mesh(new THREE.ShapeGeometry(new THREE.Shape(cast.board!.map(([x, y]) => new THREE.Vector2((x - c) * unit, (c - y) * unit)))), new THREE.MeshBasicMaterial({ color: "#fff", side: THREE.DoubleSide }));
  board.position.z = -0.022;
  root.add(board, plate);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(hr * unit * 1.9, 0.012, 14, 40), steel());
  ring.position.set(hole.x, hole.y + hr * unit * 1.75, 0);
  ring.rotation.y = 0.5;
  root.add(ring);
  const box = new THREE.Box2().setFromPoints(shape.getPoints());
  return { root, size: box.getSize(new THREE.Vector2()), ring };
}

export function dugong(kit: Kit): Thing {
  const cast = kit.casts.dugong;
  const unit = 1.28 / cast.size;
  const { root, size } = charm(kit, cast, unit);
  const figure = new Figure(cast, [cast.size / 2, cast.size / 2]);
  figure.root.scale.setScalar(unit);
  figure.root.position.z = -0.01;
  root.add(figure.root);
  const body = new THREE.Group();
  const head = new THREE.Group();
  const pivot = [262, 206] as const;
  head.position.copy(figure.at(...pivot));
  figure.root.add(body, head);
  figure.add(body, { tail: -14, torso: -8, flipperL: -4 });
  figure.add(head, { head: 0 }, pivot);
  figure.eye(head, "L", 5, "#5B8DB8", pivot);
  figure.eye(head, "R", 5, "#5B8DB8", pivot);
  figure.add(head, { arcL: 5, arcR: 5, snout: 11, snoutHappy: 11 }, pivot);
  figure.add(body, { flipperR: 13 });
  const p = figure.parts;
  return {
    root,
    flat: true,
    shadow: [size.x, size.y],
    draw: (px) => figure.draw(Math.min(px * unit * 1.25, 4)),
    act({ t, awake, burst, look }) {
      const happy = awake || burst > 0;
      p.snoutHappy!.visible = happy;
      p.snout!.visible = !happy;
      const smiling = burst > 0.15;
      p.arcL!.visible = p.arcR!.visible = smiling;
      p.eyeL!.visible = p.eyeR!.visible = !smiling;
      figure.look(look.x * 6, look.y * 6);
      const blink = t % 4.1 < 0.12 ? 1 : 0;
      p.eyeL!.material.uniforms.lid!.value = p.eyeR!.material.uniforms.lid!.value = blink;
      head.rotation.z = Math.sin(t * 5.2) * (happy ? 0.05 : 0.015);
      head.position.x = figure.at(...pivot).x + look.x * 4;
      p.tail!.rotation.z = Math.sin(t * 2.6) * 0.04;
    },
  };
}

export function toolmate(kit: Kit): Thing {
  const cast = kit.casts.handy;
  const unit = 1.34 / cast.size;
  const { root, size } = charm(kit, cast, unit);
  const maps: Record<string, THREE.Texture> = {};
  for (const name of Object.keys(cast.layers)) maps[name] = canvasTexture(Object.assign(document.createElement("canvas"), { width: 2, height: 2 }));
  const sheet = new THREE.Mesh(new THREE.PlaneGeometry(cast.size * unit, cast.size * unit), artMaterial(maps.idle!));
  root.add(sheet);
  let drawn = 0;
  return {
    root,
    shadow: [size.x, size.y],
    async draw(px) {
      const scale = Math.min(px * unit * 1.25, 8);
      if (Math.abs(scale - drawn) / scale < 0.04) return;
      drawn = scale;
      await Promise.all(
        Object.entries(cast.layers).map(async ([name, layer]) => {
          const canvas = await raster(layer.svg, layer.box, scale);
          maps[name]!.dispose();
          maps[name]!.image = canvas;
          maps[name]!.needsUpdate = true;
        }),
      );
    },
    act({ awake, held, burst, t }) {
      sheet.material.uniforms.map!.value = maps[held ? "panic" : awake || burst > 0 ? "happy" : "idle"];
      sheet.rotation.z = burst * Math.sin(t * 22) * 0.06;
    },
  };
}

/* ---------- enamel pins: die-struck metal lines, glossy colour poured between them ---------- */

type Ink = "metal" | "fill";

function pin(kit: Kit, shape: THREE.Shape, w: number, h: number, paint: (c: CanvasRenderingContext2D, ink: Ink) => void): Thing & { face: THREE.Mesh } {
  const px = 620;
  const W = Math.round(w * px);
  const H = Math.round(h * px);
  const layer = (ink: Ink) => {
    const canvas = Object.assign(document.createElement("canvas"), { width: W, height: H });
    const c = canvas.getContext("2d", { willReadFrequently: true })!;
    c.fillStyle = ink === "metal" ? "#000" : "#888";
    c.fillRect(0, 0, W, H);
    c.setTransform(px, 0, 0, -px, W / 2, H / 2);
    c.lineJoin = c.lineCap = "round";
    paint(c, ink);
    return c.getImageData(0, 0, W, H).data;
  };
  const metal = layer("metal");
  const fill = layer("fill");
  // Height map: metal stands proud, with a rounded shoulder.
  let height = new Float32Array(W * H);
  for (let i = 0; i < W * H; i++) height[i] = metal[i * 4]! / 255;
  const blur = (src: Float32Array, r: number) => {
    const pass = (from: Float32Array, stride: number, count: number, lines: number, jump: number) => {
      const to = new Float32Array(from.length);
      for (let l = 0; l < lines; l++) {
        let sum = 0;
        const base = l * jump;
        for (let k = -r; k <= r; k++) sum += from[base + Math.min(count - 1, Math.max(0, k)) * stride]!;
        for (let k = 0; k < count; k++) {
          to[base + k * stride] = sum / (2 * r + 1);
          sum += from[base + Math.min(count - 1, k + r + 1) * stride]! - from[base + Math.max(0, k - r) * stride]!;
        }
      }
      return to;
    };
    return pass(pass(src, 1, W, H, W), W, H, W, 1);
  };
  height = blur(blur(height, 3), 3);
  const color = new Uint8Array(W * H * 4);
  const rough = new Uint8Array(W * H * 4);
  const bump = new Uint8Array(W * H * 4);
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const i = y * W + x;
      const o = ((H - 1 - y) * W + x) * 4;
      const m = metal[i * 4]! / 255;
      const tint = [255, 220, 146];
      for (let k = 0; k < 3; k++) color[o + k] = fill[i * 4 + k]! * (1 - m) + tint[k]! * m;
      color[o + 3] = 255;
      rough[o + 1] = 255 * (m * 0.24 + (1 - m) * 0.32);
      rough[o + 2] = 255 * m;
      rough[o + 3] = 255;
      const dx = height[y * W + Math.min(W - 1, x + 1)]! - height[y * W + Math.max(0, x - 1)]!;
      const dy = height[Math.min(H - 1, y + 1) * W + x]! - height[Math.max(0, y - 1) * W + x]!;
      const n = new THREE.Vector3(-dx * 3.2, dy * 3.2, 1).normalize();
      bump[o] = (n.x * 0.5 + 0.5) * 255;
      bump[o + 1] = (n.y * 0.5 + 0.5) * 255;
      bump[o + 2] = (n.z * 0.5 + 0.5) * 255;
      bump[o + 3] = 255;
    }
  }
  const map = (data: Uint8Array, srgb = false) => {
    const t = new THREE.DataTexture(data, W, H);
    t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
    t.generateMipmaps = true;
    t.minFilter = THREE.LinearMipmapLinearFilter;
    t.magFilter = THREE.LinearFilter;
    t.anisotropy = 8;
    t.needsUpdate = true;
    return t;
  };
  const geometry = slab(shape, 0.035, 0.022, 5, 40);
  const uv = geometry.attributes.uv!;
  const pos = geometry.attributes.position!;
  for (let i = 0; i < pos.count; i++) uv.setXY(i, pos.getX(i) / w + 0.5, pos.getY(i) / h + 0.5);
  const face = new THREE.Mesh(
    new THREE.ShapeGeometry(shape, 40),
    new THREE.MeshPhysicalMaterial({
      map: map(color, true),
      metalnessMap: map(rough),
      roughnessMap: map(rough),
      metalness: 1,
      roughness: 1,
      normalMap: map(bump),
      clearcoat: 1,
      clearcoatRoughness: 0.06,
    }),
  );
  const fuv = face.geometry.attributes.uv!;
  const fpos = face.geometry.attributes.position!;
  for (let i = 0; i < fpos.count; i++) fuv.setXY(i, fpos.getX(i) / w + 0.5, fpos.getY(i) / h + 0.5);
  face.scale.setScalar(0.972);
  face.position.z = 0.0405;
  const root = new THREE.Group();
  root.add(new THREE.Mesh(geometry, gold()), face);
  root.traverse((n) => {
    if (n instanceof THREE.Mesh) n.castShadow = n.receiveShadow = true;
  });
  return { root, face, shadow: [w, h], act: () => {} };
}

function trophy(kit: Kit): Thing {
  // Drawn as one outline, so the same path cuts the metal and frames the enamel.
  const cup = (p: THREE.Path | CanvasRenderingContext2D) => {
    p.moveTo(-0.33, 0.62);
    p.lineTo(0.33, 0.62);
    p.lineTo(0.33, 0.52);
    p.bezierCurveTo(0.62, 0.56, 0.66, 0.1, 0.24, 0.02);
    p.bezierCurveTo(0.18, -0.08, 0.1, -0.13, 0.085, -0.2);
    p.lineTo(0.085, -0.28);
    p.lineTo(0.27, -0.34);
    p.lineTo(0.3, -0.62);
    p.lineTo(-0.3, -0.62);
    p.lineTo(-0.27, -0.34);
    p.lineTo(-0.085, -0.28);
    p.lineTo(-0.085, -0.2);
    p.bezierCurveTo(-0.1, -0.13, -0.18, -0.08, -0.24, 0.02);
    p.bezierCurveTo(-0.66, 0.1, -0.62, 0.56, -0.33, 0.52);
    p.lineTo(-0.33, 0.62);
  };
  const shape = new THREE.Shape();
  cup(shape);
  const bowl = (c: CanvasRenderingContext2D) => {
    c.beginPath();
    c.moveTo(-0.285, 0.575);
    c.lineTo(0.285, 0.575);
    c.bezierCurveTo(0.3, 0.2, 0.2, -0.02, 0.06, -0.12);
    c.lineTo(-0.06, -0.12);
    c.bezierCurveTo(-0.2, -0.02, -0.3, 0.2, -0.285, 0.575);
    c.closePath();
  };
  const made = pin(kit, shape, 1.24, 1.32, (c, ink) => {
    const line = ink === "metal";
    c.fillStyle = line ? "#fff" : "#E9B949";
    c.fillRect(-1, -1, 2, 2);
    bowl(c);
    c.fillStyle = line ? "#000" : "#1230A8";
    c.fill();
    for (const s of [1, -1]) {
      c.beginPath();
      c.moveTo(s * 0.335, 0.47);
      c.bezierCurveTo(s * 0.52, 0.5, s * 0.55, 0.17, s * 0.3, 0.1);
      c.bezierCurveTo(s * 0.33, 0.22, s * 0.34, 0.34, s * 0.335, 0.47);
      c.closePath();
      c.fillStyle = line ? "#000" : "#FFFFFF";
      c.fill();
    }
    c.beginPath();
    c.moveTo(-0.225, -0.385);
    c.lineTo(0.225, -0.385);
    c.lineTo(0.245, -0.575);
    c.lineTo(-0.245, -0.575);
    c.closePath();
    c.fillStyle = line ? "#000" : "#101426";
    c.fill();
    // Two highlights of darker enamel give the cup its roundness.
    if (!line) {
      bowl(c);
      c.save();
      c.clip();
      c.fillStyle = "#0C2283";
      c.beginPath();
      c.moveTo(0.1, 0.6);
      c.bezierCurveTo(0.12, 0.2, 0.06, 0, 0, -0.14);
      c.lineTo(0.4, -0.14);
      c.lineTo(0.4, 0.6);
      c.fill();
      c.restore();
    }
    c.fillStyle = line ? "#fff" : "#E9B949";
    c.beginPath();
    for (let k = 0; k < 10; k++) {
      const a = Math.PI / 2 + (k * Math.PI) / 5;
      const r = k % 2 ? 0.062 : 0.15;
      c.lineTo(Math.cos(a) * r, 0.29 + Math.sin(a) * r);
    }
    c.fill();
    word(c, kit.font, "3–0", 0, -0.48, 0.15);
  });
  return {
    ...made,
    act({ burst }) {
      made.root.position.y += burst * 0.12;
    },
  };
}

/** Canvas space is flipped so y points up; text has to flip back. */
function word(c: CanvasRenderingContext2D, font: string, text: string, x: number, y: number, size: number, weight = 600) {
  c.save();
  c.translate(x, y);
  c.scale(size / 100, -size / 100);
  c.font = `${weight} 100px ${font}`;
  c.textAlign = "center";
  c.textBaseline = "middle";
  c.fillText(text, 0, 4);
  c.restore();
}

function palopo(kit: Kit): Thing {
  const w = 1.42;
  const h = 0.76;
  const r = 0.17;
  const plate = (x: number, y: number, rad: number) => {
    const s = new THREE.Shape();
    s.moveTo(-x + rad, -y);
    s.lineTo(x - rad, -y);
    s.absarc(x - rad, -y + rad, rad, -Math.PI / 2, 0, false);
    s.lineTo(x, y - rad);
    s.absarc(x - rad, y - rad, rad, 0, Math.PI / 2, false);
    s.lineTo(-x + rad, y);
    s.absarc(-x + rad, y - rad, rad, Math.PI / 2, Math.PI, false);
    s.lineTo(-x, -y + rad);
    s.absarc(-x + rad, -y + rad, rad, Math.PI, Math.PI * 1.5, false);
    return s;
  };
  const made = pin(kit, plate(w / 2, h / 2, r), w, h, (c, ink) => {
    const line = ink === "metal";
    c.fillStyle = line ? "#fff" : "#E9B949";
    c.fillRect(-1, -1, 2, 2);
    const box = (x: number, y: number, rad: number, color: string) => {
      c.beginPath();
      c.roundRect(-x, -y, x * 2, y * 2, rad);
      c.fillStyle = color;
      c.fill();
    };
    box(w / 2 - 0.05, h / 2 - 0.05, r - 0.045, line ? "#000" : "#B5142F");
    c.fillStyle = line ? "#fff" : "#E9B949";
    word(c, kit.font, "Palopo", 0, 0.075, 0.37);
    c.fillStyle = line ? "#fff" : "#E9B949";
    word(c, kit.font, "Sulawesi Selatan", 0, -0.205, 0.105, 500);
  });
  return made;
}

/* ---------- Artfest: the teaser itself, playing inside a slab of black glass ---------- */

function artfest(kit: Kit): Thing {
  const root = new THREE.Group();
  const w = 1.52;
  const h = 0.855;
  const r = 0.07;
  const rect = (x: number, y: number, rad: number) => {
    const s = new THREE.Shape();
    s.moveTo(-x + rad, -y);
    s.lineTo(x - rad, -y);
    s.quadraticCurveTo(x, -y, x, -y + rad);
    s.lineTo(x, y - rad);
    s.quadraticCurveTo(x, y, x - rad, y);
    s.lineTo(-x + rad, y);
    s.quadraticCurveTo(-x, y, -x, y - rad);
    s.lineTo(-x, -y + rad);
    s.quadraticCurveTo(-x, -y, -x + rad, -y);
    return s;
  };
  const body = new THREE.Mesh(slab(rect(w / 2 + 0.035, h / 2 + 0.035, r + 0.03), 0.045, 0.014, 4, 16), new THREE.MeshPhysicalMaterial({ color: "#050506", roughness: 0.3, metalness: 0.2, clearcoat: 0.8, clearcoatRoughness: 0.08, envMapIntensity: 0.5 }));
  root.add(body);
  const poster = new THREE.TextureLoader().load("/assets/film/through-the-clock.webp");
  poster.colorSpace = THREE.SRGBColorSpace;
  const geometry = new THREE.ShapeGeometry(rect(w / 2, h / 2, r), 16);
  const uv = geometry.attributes.uv!;
  const pos = geometry.attributes.position!;
  for (let i = 0; i < pos.count; i++) uv.setXY(i, pos.getX(i) / w + 0.5, pos.getY(i) / h + 0.5);
  const material = new THREE.MeshPhysicalMaterial({ color: "#000", emissive: "#fff", emissiveMap: poster, roughness: 1, specularIntensity: 0, clearcoat: 0.7, clearcoatRoughness: 0.03, envMapIntensity: 0.3 });
  const front = new THREE.Mesh(geometry, material);
  front.position.z = 0.0375;
  root.add(front);

  let video: HTMLVideoElement | null = null;
  let texture: THREE.VideoTexture | null = null;
  const warm: THREE.Mesh[] = [];
  if (!kit.still) {
    video = document.createElement("video");
    Object.assign(video, { muted: true, loop: true, playsInline: true, preload: "metadata", src: "/assets/film/artfest-sm.mp4", poster: "/assets/film/through-the-clock.webp" });
    for (const name of ["muted", "playsinline", "webkit-playsinline"]) video.setAttribute(name, "");
    video.setAttribute("aria-hidden", "true");
    video.tabIndex = -1;
    // Safari only decodes videos that are part of the page.
    video.style.cssText = "position:absolute;width:1px;height:1px;opacity:0;pointer-events:none";
    document.body.append(video);
    texture = new THREE.VideoTexture(video);
    texture.colorSpace = THREE.SRGBColorSpace;
    const playing = material.clone();
    playing.emissiveMap = texture;
    warm.push(new THREE.Mesh(geometry, playing));
    const start = () => void video!.play().catch(() => {});
    video.addEventListener("playing", () => {
      material.emissiveMap = texture;
    }, { once: true });
    start();
    // If autoplay was refused, the first touch is permission enough.
    window.addEventListener("pointerup", start, { once: true });
  }
  return {
    root,
    shadow: [w, h],
    warm,
    act({ burst }) {
      front.scale.setScalar(1 + burst * 0.03);
    },
    destroy() {
      video?.pause();
      video?.remove();
      texture?.dispose();
    },
  };
}

export const build = (kit: Kit): Record<string, Thing> => ({
  putaranfile: putaranfile(kit),
  "bahasa-dugong": dugong(kit),
  toolmate: toolmate(kit),
  "lumi-lite": lumi(kit),
  titiket: titiket(),
  artfest: artfest(kit),
  trophy: trophy(kit),
  palopo: palopo(kit),
});
