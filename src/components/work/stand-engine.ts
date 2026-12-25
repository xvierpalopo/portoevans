import * as THREE from "three";
import { lumi, putaranfile, type Kit, type Thing } from "@/components/head/things";
import { clearGlass } from "@/components/studio/block";
import { openRoom } from "@/components/studio/room";
import { stadium } from "@/components/studio/stadium";
import { feels, Flick, project, rubber, Spring } from "@/lib/spring";
import { loadImage } from "@/lib/gl";
import { tick } from "@/lib/use-media";

export type StandName = "ring" | "pill" | "seats" | "cube";

/** How each one stands: size against the shorter side of the view, tilt towards the camera, and how it turns by itself. */
const poses: Record<StandName, { size: number; x: number; y: number; right: number; lift: number; drift: number; spin: "around" | "sway"; phone?: number }> = {
  ring: { size: 0.46, x: -0.12, y: -0.5, right: 0.2, lift: 0.1, drift: 0, spin: "sway" },
  pill: { size: 0.6, x: -0.06, y: 0.4, right: 0, lift: 0.36, drift: 0, spin: "sway" },
  seats: { size: 0.37, x: 0.5, y: 0.3, right: 0, lift: 0.46, drift: 0.09, spin: "around", phone: 0.66 },
  cube: { size: 0.3, x: 0.1, y: 0, right: 0.2, lift: 0.14, drift: 0.16, spin: "around" },
};

const SIDE = 11;

/**
 * The colour table itself. Every ball is one colour of the cube. It starts where that colour is and travels to
 * where peniruwarna sends it. Black stands at the bottom and white at the top, so turning it goes round the greys.
 */
function cube(tables: string[], onReady: () => void): Thing & { look(i: number): void; pull: Spring } {
  const root = new THREE.Group();
  const n = SIDE ** 3;
  const balls = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(0.052, 3), new THREE.MeshPhysicalMaterial({ roughness: 0.32, clearcoat: 0.7, clearcoatRoughness: 0.18, envMapIntensity: 1.1 }), n);
  balls.frustumCulled = false;
  const up = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(1, 1, 1).normalize(), new THREE.Vector3(0, 1, 0));
  balls.quaternion.copy(up);
  root.add(balls);
  const from = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) from.set([i % SIDE, Math.floor(i / SIDE) % SIDE, Math.floor(i / SIDE ** 2)].map((v) => v / (SIDE - 1)), i * 3);
  const maps = new Map<number, Float32Array<ArrayBuffer>>();
  let old: Float32Array<ArrayBuffer> = from.slice();
  let goal: Float32Array<ArrayBuffer> = from.slice();
  const pull = new Spring(0, { response: 1.3, damping: 0.62 });
  const m = new THREE.Matrix4();
  const color = new THREE.Color();
  const place = () => {
    const k = pull.x;
    for (let i = 0; i < n; i++) {
      const [r, g, b] = [0, 1, 2].map((c) => old[i * 3 + c]! + (goal[i * 3 + c]! - old[i * 3 + c]!) * k) as [number, number, number];
      balls.setMatrixAt(i, m.makeTranslation((r - 0.5) * 1.7, (g - 0.5) * 1.7, (b - 0.5) * 1.7));
      const c = (v: number) => Math.min(1, Math.max(0, v));
      balls.setColorAt(i, color.setRGB(c(r), c(g), c(b), THREE.SRGBColorSpace));
    }
    balls.instanceMatrix.needsUpdate = true;
    if (balls.instanceColor) balls.instanceColor.needsUpdate = true;
  };
  place();
  /** Reads the table at the colours the cube shows. It is a strip of 33 tiles, one per blue. */
  async function read(i: number) {
    if (!maps.has(i)) {
      const image = await loadImage(tables[i]!);
      const canvas = document.createElement("canvas");
      [canvas.width, canvas.height] = [1089, 33];
      const pen = canvas.getContext("2d", { willReadFrequently: true })!;
      pen.drawImage(image, 0, 0);
      const { data } = pen.getImageData(0, 0, 1089, 33);
      const out = new Float32Array(n * 3);
      const step = 32 / (SIDE - 1);
      for (let k = 0; k < n; k++) {
        const [r, g, b] = [0, 1, 2].map((c) => Math.round(from[k * 3 + c]! * (SIDE - 1) * step)) as [number, number, number];
        const at = (g * 1089 + b * 33 + r) * 4;
        for (let c = 0; c < 3; c++) out[k * 3 + c] = data[at + c]! / 255;
      }
      maps.set(i, out);
    }
    return maps.get(i)!;
  }
  const look = (i: number) =>
    void read(i).then((next) => {
      const k = pull.x;
      old = old.map((v, j) => v + (goal[j]! - v) * k);
      goal = next;
      pull.set(0);
      pull.to = 1;
      onReady();
    });
  let shown = -1;
  return {
    root,
    shadow: [1, 1],
    look,
    pull,
    act() {
      if (pull.x === shown) return;
      shown = pull.x;
      place();
    },
  };
}

/** One object on the page’s set. A hand can turn it; let go and it keeps the speed it had, then settles. */
export async function mountStand({ canvas, tone, name, tables = [], still }: { canvas: HTMLCanvasElement; tone: string; name: StandName; tables?: string[]; still: boolean }) {
  const font = getComputedStyle(document.body).fontFamily;
  await document.fonts.load(`600 40px ${font}`);
  const room = openRoom({ canvas, tone, polish: name === "seats" ? 0.4 : 0.6 });
  const pose = poses[name];
  // Only the ring and the pill come out of the kit, and neither needs the cast.
  const kit: Kit = { glass: ({ tint, body, thick, prism, milk = 0 }) => clearGlass({ tint, body: Math.max(body, milk), thick, prism }), font, still, casts: {} as Kit["casts"] };
  const colours = name === "cube" ? cube(tables, () => still && room.draw()) : null;
  const thing: Thing = colours ?? (name === "ring" ? putaranfile(kit) : name === "pill" ? lumi(kit) : stadium(() => still && room.draw()));
  const turn = new THREE.Group();
  turn.add(thing.root);
  room.scene.add(turn);
  thing.root.traverse((node) => {
    if (node instanceof THREE.Mesh) node.castShadow = true;
  });

  const rise = new Spring(still ? 1 : 0, { response: 0.9, damping: 0.7 });
  rise.to = 1;
  const yaw = new Spring(0, feels.home);
  const nod = new Spring(0, feels.home);
  const press = new Spring(0, feels.release);
  let drift = 0;
  let held = false;
  let size = 1;

  let drawn: Promise<unknown> | undefined;
  room.fit(() => {
    const { w, h, W } = room.view;
    const wide = W > 760;
    size = (wide ? Math.min(w * 0.44, h * 0.9) : Math.min(w, h) * 1.02 * (pose.phone ?? 1)) * pose.size;
    turn.position.set(wide ? w * pose.right : 0, wide ? h * pose.lift * 0.5 : h * 0.06, 0.2);
    drawn = thing.draw?.(room.view.px * Math.min(devicePixelRatio, 2) * size);
    void drawn?.then(room.draw);
  });

  room.each((dt, t) => {
    for (const s of [rise, yaw, nod, press]) s.step(dt || 1e-6);
    colours?.pull.step(dt || 1e-6);
    if (!held && !still) drift += dt * pose.drift;
    const sway = pose.spin === "sway" && !still ? Math.sin(t * 0.55) * 0.16 : 0;
    turn.rotation.set(pose.x + nod.x + room.look.y.x * -0.08, 0, 0);
    thing.root.rotation.y = pose.y + yaw.x + drift + sway + room.look.x.x * 0.12;
    turn.scale.setScalar(size * (0.6 + 0.4 * rise.x) * (1 - press.x * 0.05));
    thing.act({ t: still ? 0 : t, awake: room.pointer.inside, held, burst: Math.max(0, press.x), look: { x: room.look.x.x, y: room.look.y.x } });
  });

  // ---- a hand on it ----
  const flick = { now: new Flick() };
  let from = { x: 0, y: 0, yaw: 0 };
  const down = (e: PointerEvent) => {
    if (e.button) return;
    held = true;
    flick.now = new Flick();
    flick.now.add(e);
    from = { x: e.clientX, y: e.clientY, yaw: yaw.x };
    press.feel = feels.press;
    press.to = 1;
    canvas.setPointerCapture(e.pointerId);
    canvas.dataset.held = "";
    tick();
    room.start();
  };
  const move = (e: PointerEvent) => {
    if (!held) return;
    flick.now.add(e);
    yaw.feel = nod.feel = { response: 0.1, damping: 1 };
    yaw.to = from.yaw + ((e.clientX - from.x) / canvas.clientHeight) * 3.4;
    // Up and down only gives a little: that way the page still scrolls.
    if (e.pointerType === "mouse") nod.to = rubber(((e.clientY - from.y) / canvas.clientHeight) * 2, 0.5);
    if (still) room.draw();
  };
  const up = (e: PointerEvent) => {
    if (!held) return;
    held = false;
    const v = (flick.now.speed(e.timeStamp).x / canvas.clientHeight) * 3.4;
    press.feel = feels.release;
    press.to = 0;
    yaw.feel = { response: 1.4, damping: 1 };
    // It goes around as far as the throw takes it. The ring and the pill come back to face the visitor.
    yaw.to = pose.spin === "around" ? yaw.x + project(v, 0.997) : 0;
    if (pose.spin === "sway") yaw.feel = feels.home;
    yaw.v = v;
    nod.feel = feels.home;
    nod.to = 0;
    delete canvas.dataset.held;
  };
  canvas.addEventListener("pointerdown", down);
  canvas.addEventListener("pointermove", move);
  canvas.addEventListener("pointerup", up);
  canvas.addEventListener("pointercancel", up);
  const swap = (e: Event) => colours?.look((e as CustomEvent<number>).detail);
  window.addEventListener("grade", swap);
  colours?.look(0);
  // The first picture is ready before anything shows, so scrolling doesn’t stutter.
  await Promise.all([thing.loaded, drawn]);
  await room.warm();
  if (still) room.draw();
  else room.start();

  return {
    look: (i: number) => colours?.look(i),
    destroy() {
      window.removeEventListener("grade", swap);
      canvas.removeEventListener("pointerdown", down);
      canvas.removeEventListener("pointermove", move);
      canvas.removeEventListener("pointerup", up);
      canvas.removeEventListener("pointercancel", up);
      thing.destroy?.();
      room.destroy();
    },
  };
}
