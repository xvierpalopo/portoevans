import * as THREE from "three";
import { slab } from "@/components/head/glass";
import { sfx } from "@/components/head/sfx";
import { feels, Flick, Spring } from "@/lib/spring";
import { tick } from "@/lib/use-media";
import { rounded } from "./block";
import { openRoom } from "./room";

const { clamp } = THREE.MathUtils;

export type Piece = { name: string; logo?: string; icon?: string; thing?: "camera" | "laptop"; mark?: string; face: string; ink: string };

type Options = {
  canvas: HTMLCanvasElement;
  /** Takes the pointer. The canvas lies under the words. */
  pin: HTMLElement;
  /** The words on the desk. Nothing slides under them. */
  words: { title: HTMLElement; lead: HTMLElement };
  /** The line and the button at the bottom edge. */
  foot: HTMLElement;
  pieces: Piece[];
  still: boolean;
  onPick: (index: number) => void;
  /** True once something has left its place. */
  onMess: (messy: boolean) => void;
};

export type Desk = Awaited<ReturnType<typeof mountDesk>>;

type Body = {
  root: THREE.Group;
  /** Half its size, and where it belongs. */
  hw: number;
  hh: number;
  hx: number;
  hy: number;
  x: number;
  y: number;
  a: number;
  vx: number;
  vy: number;
  va: number;
  /** One over its mass and its inertia. Zero for something that can’t be moved. */
  m: number;
  i: number;
  z: Spring;
  tx: Spring;
  ty: Spring;
  home: number;
  wait: number;
  /** A slightly careless hand laid these out. */
  skew: number;
};

const DEEP = 0.2;
const STEP = 1 / 120;

/** The logos all live in one sprite. Each is drawn once, in its own colour, onto the face of its tile. */
async function logos() {
  const text = await fetch("/assets/icons/tools.svg").then((r) => r.text());
  const sprite = new DOMParser().parseFromString(text, "image/svg+xml");
  return async (id: string, color: string, px: number) => {
    const symbol = sprite.getElementById(id);
    if (!symbol) return null;
    // Wordmarks are wide, so the height follows from the drawing.
    const [, , vw, vh] = symbol.getAttribute("viewBox")!.split(" ").map(Number) as [number, number, number, number];
    const image = new Image(px, Math.round((px * vh) / vw));
    image.src = `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="${px}" height="${Math.round((px * vh) / vw)}" viewBox="${symbol.getAttribute("viewBox")}" color="${color}" fill="${color}">${symbol.innerHTML}</svg>`)}`;
    await image.decode();
    return image;
  };
}

/** A desk from straight above, with every tool on it as a tile. They have weight: pick one up, throw it, and it knocks the others away. */
export async function mountDesk({ canvas, pin, words, foot, pieces, still, onPick, onMess }: Options) {
  const font = getComputedStyle(document.body).fontFamily;
  const [logo] = await Promise.all([logos(), document.fonts.load(`500 40px ${font}`), document.fonts.load(`600 40px ${font}`)]);
  // The wall of the studio is the desk: the camera looks straight at it, so it looks straight down.
  const room = openRoom({ canvas, tone: "tools", floor: -24, wall: -DEEP, height: 0, distance: 13, polish: 0, pauses: true });
  const { scene, view } = room;
  room.key.position.set(-6.4, 6.2, 6.4);
  room.key.angle = 0.52;
  room.key.penumbra = 1;
  room.key.intensity = 520;
  room.fill.intensity = 0.16;
  room.backdrop.material.color.multiplyScalar(0.62);
  room.rim.position.set(7, -3, 2.4);

  const env = room.env.soft;
  // Two kinds of shader for the whole desk, with a print and without. More would keep the first screen waiting.
  const coat = (extra: THREE.MeshPhysicalMaterialParameters) => new THREE.MeshPhysicalMaterial({ roughness: 0.32, clearcoat: 1, clearcoatRoughness: 0.05, envMap: env, envMapIntensity: 0.55, ...extra });
  // Clear acrylic on plain paper: there is nothing behind it to bend, so what you see of it is its reflections, laid
  // over the desk at full strength, and a little of the desk’s own light held back.
  const glass = coat({ color: "#3a2408", roughness: 0.05, transparent: true, opacity: 0.3, envMapIntensity: 1.5, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, depthWrite: false });

  const bodies: Body[] = [];
  const add = (g: THREE.BufferGeometry, m: THREE.Material, parent: THREE.Object3D, x = 0, y = 0, z = 0) => {
    const mesh = new THREE.Mesh(g, m);
    mesh.position.set(x, y, z);
    mesh.castShadow = mesh.receiveShadow = true;
    parent.add(mesh);
    return mesh;
  };
  const sheet = (w: number, h: number) => {
    const c = document.createElement("canvas");
    [c.width, c.height] = [w, h];
    return c.getContext("2d")!;
  };
  const printed = (pen: CanvasRenderingContext2D) => {
    const map = new THREE.CanvasTexture(pen.canvas);
    map.colorSpace = THREE.SRGBColorSpace;
    map.anisotropy = 8;
    return map;
  };
  /** Stretches a print over the front of a plate. */
  const face = (g: THREE.BufferGeometry, w: number, h: number) => {
    const [p, uv] = [g.attributes.position!, g.attributes.uv!];
    for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / w + 0.5, p.getY(i) / h + 0.5);
    return g;
  };
  /** The largest size at which a line still fits. */
  const fitted = (pen: CanvasRenderingContext2D, text: string, width: number, most: number, weight = 600) => {
    pen.font = `${weight} 100px ${font}`;
    const size = Math.min(most, (width / pen.measureText(text).width) * 100);
    pen.font = `${weight} ${size}px ${font}`;
    return size;
  };

  /** Tiles are made one unit wide and scaled to the desk. There are only two shapes, so each is cut once. */
  const GAP = 0.13;
  const shapes = [1, 2 + GAP].map((wide) => {
    const [w, h] = [wide - 0.13, 0.87];
    return { w, h, base: slab(rounded(wide, 1, 0.24), DEEP - 0.13, 0.065, 6, 14), plate: face(slab(rounded(w, h, 0.18), 0.03, 0.018, 4, 14), w, h) };
  });
  const made = await Promise.all(
    pieces.map(async (piece) => {
      const root = new THREE.Group();
      const { w, h, base, plate } = shapes[piece.thing ? 1 : 0]!;
      add(base, glass, root);
      const pen = sheet(Math.round(384 * (w / h)), 384);
      const { width: W, height: H } = pen.canvas;
      pen.fillStyle = piece.face;
      pen.fillRect(0, 0, W, H);
      pen.fillStyle = piece.ink;
      pen.textBaseline = "alphabetic";
      const top = DEEP / 2 - 0.005;
      const maker = piece.thing && piece.icon ? await logo(piece.icon, piece.ink, 512) : null;
      const ratio = maker ? maker.width / maker.height : 1;
      if (piece.thing === "camera") {
        // The maker on top, the model under it, the way it is printed on the body.
        const wide = W * 0.4;
        if (maker) pen.drawImage(maker, W * 0.08, H * 0.27, wide, wide / ratio);
        const size = fitted(pen, piece.mark!, W * 0.4, 84, 500);
        pen.fillText(piece.mark!, W * 0.08, H * 0.27 + wide / ratio + size * 1.16);
        add(plate, coat({ map: printed(pen), roughness: 0.5, clearcoat: 0.35, clearcoatRoughness: 0.3 }), root, 0, 0, top);
        lens(root, w / 2 - 0.47, top);
      } else if (piece.thing) {
        const tall = H * (ratio > 1.2 ? 0.34 : 0.46);
        const size = fitted(pen, piece.mark!, W * 0.8 - tall * ratio - 26, 112);
        const from = (W - tall * ratio - 26 - pen.measureText(piece.mark!).width) / 2;
        if (maker) pen.drawImage(maker, from, (H - tall) / 2, tall * ratio, tall);
        pen.fillText(piece.mark!, from + tall * ratio + 26, H / 2 + size * 0.36);
        add(plate, coat({ map: printed(pen), metalness: 1, roughness: 0.34, clearcoat: 0.2, envMapIntensity: 0.95 }), root, 0, 0, top);
      } else {
        const full = piece.logo ? Object.assign(new Image(), { src: piece.logo }) : null;
        await full?.decode();
        const image = piece.icon ? await logo(piece.icon, piece.ink, 384) : null;
        if (full) pen.drawImage(full, 0, 0, W, H);
        else if (image) {
          const size = H * 0.56;
          pen.drawImage(image, (W - size) / 2, (H - size) / 2, size, size);
        } else {
          pen.textAlign = "center";
          const lines = piece.name.length > 6 ? [piece.name.slice(0, 4), piece.name.slice(4)] : [piece.name];
          const size = Math.min(...lines.map((line) => fitted(pen, line, W * 0.74, 150)));
          pen.font = `600 ${size}px ${font}`;
          lines.forEach((line, k) => pen.fillText(line, W / 2, H / 2 + size * (0.36 + (k - (lines.length - 1) / 2) * 0.96)));
        }
        add(plate, coat({ map: printed(pen) }), root, 0, 0, top);
      }
      scene.add(root);
      return root;
    }),
  );

  /** Front glass of a camera lens: rings, a dark well, and a coating that turns violet and green. */
  function lens(parent: THREE.Object3D, x: number, z: number) {
    const ring = (points: [number, number][]) => new THREE.LatheGeometry(points.map(([r, y]) => new THREE.Vector2(r, y)), 72).rotateX(Math.PI / 2);
    const dark = coat({ color: "#17181b", metalness: 0.9, roughness: 0.34, clearcoat: 0.1, envMapIntensity: 0.9 });
    const rim = coat({ color: "#d9dde3", metalness: 1, roughness: 0.18, clearcoat: 0.1, envMapIntensity: 0.9 });
    const g = new THREE.Group();
    g.position.set(x, 0, z);
    parent.add(g);
    add(ring([[0.36, 0], [0.36, 0.115], [0.35, 0.13], [0.315, 0.135], [0.3, 0.125], [0.245, 0.05], [0, 0.04]]), dark, g);
    add(ring([[0.367, 0.02], [0.372, 0.03], [0.372, 0.05], [0.367, 0.06]]), rim, g);
    const cap = new THREE.SphereGeometry(0.42, 48, 24, 0, Math.PI * 2, 0, 0.62).rotateX(Math.PI / 2).translate(0, 0, -0.42 + 0.115);
    // The coating: what it reflects turns from violet in the middle to green at the rim.
    const pen = sheet(256, 256);
    const glow = pen.createRadialGradient(128, 128, 0, 128, 128, 128);
    for (const [at, color] of [[0, "#0a0a12"], [0.3, "#1a1440"], [0.42, "#5b3fb0"], [0.6, "#24388f"], [0.78, "#1f8f86"], [0.92, "#0d2b2a"], [1, "#050708"]] as const) glow.addColorStop(at, color);
    pen.fillStyle = glow;
    pen.fillRect(0, 0, 256, 256);
    add(face(cap, 0.5, 0.5), coat({ map: printed(pen), metalness: 1, roughness: 0.06, clearcoat: 1, clearcoatRoughness: 0.01, envMapIntensity: 1.3 }), g);
  }

  made.forEach((root, k) => {
    const wide = Boolean(pieces[k]!.thing);
    bodies.push({ root, hw: 0.5, hh: 0.5, hx: 0, hy: 0, x: 0, y: 0, a: 0, vx: 0, vy: 0, va: 0, m: wide ? 0.42 : 1, i: 0, z: new Spring(0, { response: 0.42, damping: 0.72 }), tx: new Spring(0, feels.follow), ty: new Spring(0, feels.follow), home: 0, wait: 0, skew: (((k * 47) % 13) - 6) * 0.006 });
  });
  /** The title. It stands on the desk like everything else, and doesn’t give way. */
  const title: Body = { ...bodies[0]!, root: new THREE.Group(), m: 0, i: 0, hw: 0, hh: 0 };
  const edge = { l: 0, r: 0, t: 0, b: 0 };
  let size = 1;

  // ---- places ----
  let laid = false;
  room.fit(() => {
    const { W, H, px } = view;
    const X = (v: number) => (v - W / 2) / px;
    const Y = (v: number) => (H / 2 - v) / px;
    const margin = parseFloat(getComputedStyle(words.title.parentElement!).paddingLeft) + words.title.parentElement!.offsetLeft;
    const right = Math.max(words.title.offsetLeft + words.title.offsetWidth, words.lead.offsetLeft + words.lead.offsetWidth);
    const under = words.lead.offsetTop + words.lead.offsetHeight;
    const top = Math.min(words.title.offsetTop, 84);
    const bottom = foot.offsetTop;
    const wide = view.wide;
    const cols = wide ? 10 : 5;
    const rows = wide ? 5 : 6;
    const inner = W - margin * 2;
    const from = wide ? top : under + 20;
    // One tile plus the space next to it, limited by both sides of the desk.
    const cell = Math.min((inner + (inner / cols) * GAP * 0.88) / cols, (bottom - from - 8) / rows);
    const tile = cell / (1 + GAP);
    size = tile / px;
    const left = wide ? W - margin - cell * cols + (cell - tile) : (W - cell * cols + (cell - tile)) / 2;
    const start = wide ? bottom - 8 - cell * rows : from + Math.max(0, (bottom - from - 8 - cell * rows) / 2);
    // On a wide desk the title keeps the upper left corner, and the tiles go around it.
    const taken = Array.from({ length: rows }, (_, r) => Array.from({ length: cols }, (_, c) => wide && left + c * cell < right + 24 && start + r * cell < under + 20));
    const place = (n: number) => {
      for (let r = 0; r < rows; r++)
        for (let c = 0; c + n <= cols; c++)
          if (taken[r]!.slice(c, c + n).every((t) => !t)) {
            for (let k = 0; k < n; k++) taken[r]![c + k] = true;
            return { r, c };
          }
      return { r: rows - 1, c: cols - n };
    };
    // Wide ones first look for a place, the small ones fill what is left.
    const order = pieces.map((_, k) => k).sort((a, b) => Number(Boolean(pieces[b]!.thing)) - Number(Boolean(pieces[a]!.thing)) || a - b);
    for (const k of order) {
      const b = bodies[k]!;
      const n = pieces[k]!.thing ? 2 : 1;
      const { r, c } = place(n);
      const old = { x: b.hx, y: b.hy };
      b.hx = X(left + c * cell + (n * cell - (cell - tile)) / 2);
      b.hy = Y(start + r * cell + tile / 2);
      b.hw = (size * (n === 2 ? 2 + GAP : 1)) / 2;
      b.hh = size / 2;
      b.i = b.m / ((b.hw * b.hw + b.hh * b.hh) / 3);
      b.root.scale.setScalar(size);
      if (laid) {
        b.x += b.hx - old.x;
        b.y += b.hy - old.y;
      } else {
        b.x = b.hx;
        b.y = b.hy;
        b.a = b.skew;
      }
    }
    laid = true;
    edge.l = X(12);
    edge.r = X(W - 12);
    edge.t = Y(wide ? 12 : under + 6);
    edge.b = Y(bottom);
    title.hw = wide ? (right - margin) / px / 2 + 0.1 : 0;
    title.hh = wide ? (under - words.title.offsetTop) / px / 2 : 0;
    title.x = X((margin + right) / 2);
    title.y = Y((words.title.offsetTop + under) / 2);
  });

  // ---- hands ----
  let held: { b: Body; id: number; dx: number; dy: number; tx: number; ty: number; x0: number; y0: number; moved: boolean; flick: Flick } | null = null;
  const point = (e: PointerEvent) => {
    const box = canvas.getBoundingClientRect();
    return { x: (e.clientX - box.left - view.W / 2) / view.px, y: (view.H / 2 - e.clientY + box.top) / view.px };
  };
  const inside = (b: Body, x: number, y: number) => {
    const [c, s] = [Math.cos(b.a), Math.sin(b.a)];
    const [dx, dy] = [x - b.x, y - b.y];
    return Math.abs(dx * c + dy * s) < b.hw * 1.03 && Math.abs(dy * c - dx * s) < b.hh * 1.03;
  };
  const under = (e: PointerEvent) => {
    const { x, y } = point(e);
    return bodies.reduce<Body | null>((best, b) => (b.wait <= 0 && inside(b, x, y) && (!best || b.z.x > best.z.x) ? b : best), null);
  };
  const messy = () => onMess(bodies.some((b) => !b.home && Math.hypot(b.x - b.hx, b.y - b.hy) > size * 0.3));
  const onDown = (e: PointerEvent) => {
    if (held || !e.isPrimary || e.button || (e.target as Element).closest("button, a")) return;
    const b = under(e);
    if (!b) return;
    const { x, y } = point(e);
    held = { b, id: e.pointerId, dx: x - b.x, dy: y - b.y, tx: b.x, ty: b.y, x0: e.clientX, y0: e.clientY, moved: false, flick: new Flick() };
    held.flick.add(e);
    b.home = 0;
    // It gives way under the finger first.
    b.z.to = -0.04;
    onPick(bodies.indexOf(b));
    sfx.tick(0.5);
  };
  let over: Body | null = null;
  const onMove = (e: PointerEvent) => {
    if (!held) {
      if (e.pointerType !== "mouse" || !room.pointer.inside) return;
      const next = (e.target as Element).closest("button, a") ? null : under(e);
      if (next === over) return;
      if (over) over.z.to = 0;
      if (next) next.z.to = 0.07;
      over = next;
      pin.style.cursor = next ? "grab" : "";
      return;
    }
    if (e.pointerId !== held.id) return;
    held.flick.add(e);
    if (!held.moved) {
      if (Math.hypot(e.clientX - held.x0, e.clientY - held.y0) < 5) return;
      held.moved = true;
      pin.setPointerCapture(e.pointerId);
      pin.style.cursor = "grabbing";
      held.b.z.to = 0.42;
      tick();
      sfx.grab();
    }
    const { x, y } = point(e);
    held.tx = x - held.dx;
    held.ty = y - held.dy;
  };
  const onUp = (e: PointerEvent) => {
    if (!held || e.pointerId !== held.id) return;
    const { b, moved, flick } = held;
    held = null;
    pin.style.cursor = "";
    b.z.to = 0;
    b.tx.to = b.ty.to = 0;
    if (!moved) {
      // A tap: it hops.
      b.z.v = 2.6;
      return;
    }
    const v = flick.speed(e.timeStamp);
    b.vx = clamp(v.x / view.px, -16, 16);
    b.vy = clamp(-v.y / view.px, -16, 16);
    // Held by a corner, it leaves the hand spinning.
    b.va = clamp((held_(b, e) * Math.hypot(b.vx, b.vy)) / size, -9, 9);
    if (Math.hypot(b.vx, b.vy) > 4) sfx.throw();
    else sfx.drop();
  };
  /** How far off-centre it was held, across the direction it flies in. */
  const held_ = (b: Body, e: PointerEvent) => {
    const { x, y } = point(e);
    const l = Math.hypot(b.vx, b.vy) || 1;
    return (((x - b.x) * b.vy - (y - b.y) * b.vx) / l) * 0.8;
  };
  pin.addEventListener("pointerdown", onDown);
  pin.addEventListener("pointermove", onMove);
  pin.addEventListener("pointerup", onUp);
  pin.addEventListener("pointercancel", onUp);

  // ---- knocking into each other ----
  const corners = (b: Body) => {
    const [c, s] = [Math.cos(b.a), Math.sin(b.a)];
    return ([[1, 1], [-1, 1], [-1, -1], [1, -1]] as const).map(([u, v]) => ({ x: b.x + u * b.hw * c - v * b.hh * s, y: b.y + u * b.hw * s + v * b.hh * c }));
  };
  /** Two boxes at any angle: the direction they overlap least, and the point where they touch. */
  function touch(a: Body, b: Body) {
    const far = Math.hypot(b.x - a.x, b.y - a.y);
    if (far > Math.hypot(a.hw, a.hh) + Math.hypot(b.hw, b.hh)) return null;
    let best = { deep: Infinity, x: 0, y: 0 };
    for (const angle of [a.a, a.a + Math.PI / 2, b.a, b.a + Math.PI / 2]) {
      const [nx, ny] = [Math.cos(angle), Math.sin(angle)];
      const along = (o: Body) => o.hw * Math.abs(Math.cos(o.a) * nx + Math.sin(o.a) * ny) + o.hh * Math.abs(-Math.sin(o.a) * nx + Math.cos(o.a) * ny);
      const d = (b.x - a.x) * nx + (b.y - a.y) * ny;
      const deep = along(a) + along(b) - Math.abs(d);
      if (deep <= 0) return null;
      if (deep < best.deep) best = { deep, x: d < 0 ? -nx : nx, y: d < 0 ? -ny : ny };
    }
    const touching = [...corners(b).filter((p) => inside(a, p.x, p.y)), ...corners(a).filter((p) => inside(b, p.x, p.y))];
    const n = touching.length || 1;
    const at = touching.length ? touching.reduce((sum, p) => ({ x: sum.x + p.x / n, y: sum.y + p.y / n }), { x: 0, y: 0 }) : { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
    return { ...best, at };
  }
  function knock(a: Body, b: Body) {
    const hit = touch(a, b);
    if (!hit) return;
    const { x: nx, y: ny, at, deep } = hit;
    // A tile in the hand moves the others and isn’t moved by them.
    const [ma, ia] = held?.b === a ? [0, 0] : [a.m, a.i];
    const [mb, ib] = held?.b === b ? [0, 0] : [b.m, b.i];
    const sum = ma + mb;
    if (!sum) return;
    const push = (Math.max(0, deep - 0.002) * 0.5) / sum;
    a.x -= nx * push * ma;
    a.y -= ny * push * ma;
    b.x += nx * push * mb;
    b.y += ny * push * mb;
    const [ax, ay, bx, by] = [at.x - a.x, at.y - a.y, at.x - b.x, at.y - b.y];
    const vx = b.vx - b.va * by - (a.vx - a.va * ay);
    const vy = b.vy + b.va * bx - (a.vy + a.va * ax);
    const closing = vx * nx + vy * ny;
    if (closing >= 0) return;
    const [ca, cb] = [ax * ny - ay * nx, bx * ny - by * nx];
    const j = (-(closing < -0.5 ? 1.42 : 1) * closing) / (sum + ca * ca * ia + cb * cb * ib);
    // Their sides rub.
    const [ux, uy] = [-ny, nx];
    const [ta, tb] = [ax * uy - ay * ux, bx * uy - by * ux];
    const f = clamp(-(vx * ux + vy * uy) / (sum + ta * ta * ia + tb * tb * ib), -j * 0.22, j * 0.22);
    const [px, py] = [nx * j + ux * f, ny * j + uy * f];
    a.vx -= px * ma;
    a.vy -= py * ma;
    a.va -= (ax * py - ay * px) * ia;
    b.vx += px * mb;
    b.vy += py * mb;
    b.va += (bx * py - by * px) * ib;
    if (closing < -1.6) sfx.bonk(Math.min(0.55, -closing / 22));
  }
  function move(dt: number) {
    for (const b of bodies) {
      if (held?.b === b) {
        if (!held.moved) continue;
        const k = 1 - Math.exp(-dt * 34);
        const [ox, oy] = [b.x, b.y];
        b.x += (held.tx - b.x) * k;
        b.y += (held.ty - b.y) * k;
        b.vx = (b.x - ox) / dt;
        b.vy = (b.y - oy) / dt;
        b.va = 0;
        b.ty.to = clamp(b.vx * 0.05, -0.42, 0.42);
        b.tx.to = clamp(-b.vy * 0.05, -0.42, 0.42);
        continue;
      }
      if (b.home) {
        // Tidying up: over the others and back to its own place.
        const w = 2 * Math.PI * 1.5;
        b.vx += ((b.hx - b.x) * w * w - b.vx * w * 1.7) * dt;
        b.vy += ((b.hy - b.y) * w * w - b.vy * w * 1.7) * dt;
        b.va += ((b.skew - b.a) * w * w - b.va * w * 1.7) * dt;
        if (Math.hypot(b.hx - b.x, b.hy - b.y) < 0.02) b.z.to = 0;
        if (Math.hypot(b.hx - b.x, b.hy - b.y) < 0.002 && Math.hypot(b.vx, b.vy) < 0.02 && Math.abs(b.skew - b.a) < 0.004 && Math.abs(b.va) < 0.02) b.home = b.vx = b.vy = b.va = 0;
      } else {
        // Dry friction: it slides, slows down evenly and stops.
        const v = Math.hypot(b.vx, b.vy);
        const slow = Math.max(0, v - (5.5 + v * 0.7) * dt) / (v || 1);
        b.vx *= slow;
        b.vy *= slow;
        b.va = Math.sign(b.va) * Math.max(0, Math.abs(b.va) - (9 + Math.abs(b.va)) * dt);
      }
      b.x += b.vx * dt;
      b.y += b.vy * dt;
      b.a += b.va * dt;
      if (b.home) continue;
      const [c, s] = [Math.abs(Math.cos(b.a)), Math.abs(Math.sin(b.a))];
      const [ex, ey] = [b.hw * c + b.hh * s, b.hw * s + b.hh * c];
      if (b.x < edge.l + ex || b.x > edge.r - ex) {
        b.x = b.x < edge.l + ex ? edge.l + ex : edge.r - ex;
        if (Math.abs(b.vx) > 2) sfx.bonk(0.2);
        b.vx *= -0.45;
      }
      if (b.y > edge.t - ey || b.y < edge.b + ey) {
        b.y = b.y > edge.t - ey ? edge.t - ey : edge.b + ey;
        if (Math.abs(b.vy) > 2) sfx.bonk(0.2);
        b.vy *= -0.45;
      }
    }
    const low = bodies.filter((b) => !b.home && b.wait <= 0);
    for (let i = 0; i < low.length; i++) {
      for (let j = i + 1; j < low.length; j++) knock(low[i]!, low[j]!);
      if (title.hw) knock(title, low[i]!);
    }
  }

  let left = 0;
  let check = 0;
  const pose = (b: Body) => {
    b.root.position.set(b.x, b.y, b.z.x);
    b.root.rotation.set(b.tx.x, b.ty.x, b.a);
  };
  const stop = room.each((dt) => {
    if (!still && dt) {
      left = Math.min(left + dt, 0.05);
      for (; left >= STEP; left -= STEP) move(STEP);
      for (const b of bodies) {
        if (b.wait > 0) {
          b.wait -= dt;
          b.root.visible = b.wait <= 0;
          continue;
        }
        const down = b.z.x > 0.2 && b.z.to === 0;
        b.z.step(dt);
        if (down && b.z.x < 0.02 && b.z.v < -1.5) sfx.tick(0.3);
        b.tx.step(dt);
        b.ty.step(dt);
      }
      if ((check += dt) > 0.25) {
        check = 0;
        messy();
      }
    }
    for (const b of bodies) pose(b);
  });

  // Cut to size first, then warm up: the other way round, everything is new again.
  room.resize();
  await room.warm().catch(() => {});
  if (still) room.draw();
  else {
    // Laid out by hand, quickly, from the left.
    for (const b of bodies) {
      b.root.visible = false;
      b.wait = 0.08 + ((b.hx - edge.l) / (edge.r - edge.l)) * 0.42 + Math.random() * 0.14;
      b.z.x = 3.4;
      b.z.v = -7;
      b.a = b.skew + (Math.random() - 0.5) * 0.5;
      b.home = 1;
    }
    room.start();
  }

  return {
    tidy() {
      bodies.forEach((b) => {
        if (held?.b === b) return;
        b.home = 1;
        const far = Math.hypot(b.x - b.hx, b.y - b.hy);
        if (far > 0.04) b.z.to = 0.32 + Math.min(0.5, far * 0.12);
        // The short way round.
        b.a = Math.atan2(Math.sin(b.a), Math.cos(b.a));
      });
    },
    destroy() {
      stop();
      pin.removeEventListener("pointerdown", onDown);
      pin.removeEventListener("pointermove", onMove);
      pin.removeEventListener("pointerup", onUp);
      pin.removeEventListener("pointercancel", onUp);
      scene.traverse((n) => {
        if (n instanceof THREE.Mesh) (n.material as THREE.MeshPhysicalMaterial).map?.dispose();
      });
      room.destroy();
    },
  };
}
