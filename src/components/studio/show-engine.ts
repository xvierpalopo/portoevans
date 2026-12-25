import * as THREE from "three";
import { canvasTexture, loadCast } from "@/components/head/art";
import { dugong, lumi, putaranfile, toolmate, type Kit, type Thing } from "@/components/head/things";
import { feels, Flick, project, rubber, Spring } from "@/lib/spring";
import { glide as air, play } from "@/lib/sound";
import { toneOf } from "@/lib/tones";
import { tick } from "@/lib/use-media";
import { clearGlass, FilmBlock } from "./block";
import { wheelSteps } from "@/lib/steps";
import { openRoom } from "./room";
import { stadium } from "./stadium";

const { clamp, smoothstep } = THREE.MathUtils;

export type Act = { slug: string; name: string; wide: { video: string; poster: string }; tall: { video: string; poster: string } };

type Options = {
  canvas: HTMLCanvasElement;
  /** The tall wrapper the page scrolls through, and the part of it that holds still. */
  track: HTMLElement;
  pin: HTMLElement;
  acts: Act[];
  /** Real links that lie exactly over each block. */
  doors: readonly (HTMLElement | null)[];
  still: boolean;
  /** Which set is lit, whenever that changes. */
  onAct: (index: number) => void;
};

export type Show = Awaited<ReturnType<typeof mountShow>>;

/** Scrolling rests on each set and moves briskly between them. */
const rest = (raw: number) => {
  const i = Math.floor(raw);
  const f = clamp((raw - i - 0.3) / 0.4, 0, 1);
  return i + f * f * (3 - 2 * f);
};

/** The projects, one set after another in the same studio. Scroll or swipe sideways to walk to the next one. */
export async function mountShow({ canvas, track, pin, acts, doors, still, onAct }: Options) {
  const font = getComputedStyle(document.body).fontFamily;
  const [dugongCast, handy] = await Promise.all([loadCast("dugong"), loadCast("handy"), document.fonts.load(`500 40px ${font}`), document.fonts.load(`600 40px ${font}`)]);
  const room = openRoom({ canvas, tone: acts[0]!.slug });
  const { scene, view } = room;
  const kit: Kit = { glass: ({ tint, body, thick, prism, milk = 0 }) => clearGlass({ tint: `#${new THREE.Color(tint).lerp(new THREE.Color("#ffffff"), tint === "#7440FF" ? 0.3 : 0).getHexString()}`, body: body * 0.6, thick, prism, milk: tint === "#7440FF" ? 0.8 : milk * 0.6 }), font, still, casts: { dugong: dugongCast, handy } };
  const makers: Record<string, () => Thing> = {
    putaranfile: () => putaranfile(kit),
    "bahasa-dugong": () => dugong(kit),
    toolmate: () => toolmate(kit),
    "lumi-lite": () => lumi(kit),
    titiket: () => stadium(room.draw),
  };

  // ---- one set per project ----
  const sets = acts.map((act, i) => {
    const root = new THREE.Group();
    const wide = new FilmBlock(act.wide, room.draw);
    const tall = act.tall.video === act.wide.video ? wide : new FilmBlock(act.tall, room.draw);
    const thing = makers[act.slug]?.();
    if (thing) {
      thing.root.traverse((n) => {
        if (n instanceof THREE.Mesh) n.castShadow = true;
      });
      root.add(thing.root);
    }
    const wall = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshStandardMaterial({ transparent: true, roughness: 0.5, envMapIntensity: 0.4, depthWrite: false }));
    wall.receiveShadow = true;
    wall.renderOrder = -10;
    scene.add(root, wall);
    const lean = { x: new Spring(0, feels.follow), y: new Spring(0, feels.follow), poke: new Spring(0, feels.home) };
    return { act, i, root, wide, tall, film: wide, thing, wall, lean, label: new THREE.Color(toneOf(act.slug).label), burst: 0, spot: new THREE.Vector3(), home: new THREE.Vector3(), scale: 1, lit: 0 };
  });

  /** The name, painted on the backdrop behind the block, so the lamp and the shadows fall on it too. */
  function letter(set: (typeof sets)[number], maxW: number, maxH: number) {
    const lines = [set.act.name];
    const px = 300;
    const sheet = document.createElement("canvas");
    const c = sheet.getContext("2d")!;
    const style = () => {
      c.font = `500 ${px}px ${font}`;
      c.textBaseline = "alphabetic";
      if ("letterSpacing" in c) c.letterSpacing = `${-0.05 * px}px`;
    };
    style();
    const w = Math.max(...lines.map((l) => c.measureText(l).width)) + px * 0.12;
    const h = px * (0.92 * lines.length + 0.3);
    sheet.width = Math.ceil(w);
    sheet.height = Math.ceil(h);
    style();
    c.fillStyle = "#fff";
    lines.forEach((l, k) => c.fillText(l, px * 0.04, px * (0.86 + 0.92 * k)));
    set.wall.material.map?.dispose();
    const map = canvasTexture(sheet);
    map.anisotropy = 8;
    set.wall.material.map = map;
    set.wall.material.needsUpdate = true;
    const k = Math.min(maxW / w, maxH / h);
    set.wall.scale.set(w * k, h * k, 1);
    return { w: w * k, h: h * k };
  }

  /** The mascots are drawn from vectors at their own size. Nobody should see one half done. */
  let drawn: (Promise<unknown> | undefined)[] = [];
  room.fit(() => {
    drawn = [];
    const { w, h, wide } = view;
    view.lift = wide ? 0.16 : h * 0.15;
    const back = (13 - room.wall) / 13;
    for (const s of sets) {
      s.film = wide ? s.wide : s.tall;
      for (const f of new Set([s.wide, s.tall])) {
        f.root.removeFromParent();
        if (f !== s.film) f.pause();
      }
      s.root.add(s.film.root);
      const ratio = wide || s.tall === s.wide ? 16 / 9 : 4 / 5;
      const bw = wide ? Math.min(w * 0.54, h * 0.5 * ratio) : Math.min(w * 0.88, h * 0.47 * ratio);
      const bh = bw / ratio;
      s.film.size(bw, bh);
      if (wide) s.spot.set(w * 0.465 - bw / 2, room.floor + bh / 2 + 0.035, 0);
      else s.spot.set(0, room.floor + bh / 2 + 0.035, 0);
      const name = letter(s, w * back * 0.9, wide ? h * 0.36 : h * 0.3);
      // Its left edge stands on the page’s own margin.
      const margin = parseFloat(getComputedStyle(pin).paddingLeft) / view.px;
      // It stands on the block, so the film never hides it. A wide screen lets it hang higher when there is room.
      const top = room.floor + bh + 0.035;
      const eye = 0.35 - view.lift;
      const foot = eye + (top - eye) * back + name.h * 0.2;
      const y = wide ? Math.max(foot, (h / 2 - 0.07 * h) * back - name.h / 2 - view.lift) : foot;
      s.home.set((-w / 2 + margin) * back + name.w / 2 - name.h * 0.03, y, room.wall + 0.012);
      s.wall.position.copy(s.home);
      if (s.thing) {
        s.scale = s.act.slug === "titiket" ? (wide ? 0.94 : 0.66) : (wide ? 1.05 : 0.62) * (s.act.slug === "lumi-lite" ? 1.05 : 1);
        const ready = s.thing.draw?.(view.px * Math.min(devicePixelRatio, 2) * s.scale);
        drawn.push(ready);
        void ready?.then(room.draw);
      }
    }
  });

  // ---- where the visitor is ----
  const N = acts.length;
  const at = new Spring(0, { response: 0.34, damping: 1 });
  const pull = new Spring(0, feels.snap);
  let held = false;
  /** A drag that ends over the block is not a tap on it. */
  let eat = false;
  let current = -1;
  const raw = () => {
    const box = track.getBoundingClientRect();
    return clamp((-box.top / Math.max(1, box.height - pin.offsetHeight)) * (N - 1), 0, N - 1);
  };
  const jump = (index: number) => {
    const box = track.getBoundingClientRect();
    window.scrollTo({ top: window.scrollY + box.top + ((box.height - pin.offsetHeight) * index) / (N - 1), behavior: "instant" });
  };
  /** Walks to a set. The page is put there at once and the camera catches up, so nothing jumps. */
  function go(index: number, speed = 0) {
    const goal = clamp(index, 0, N - 1);
    const here = at.x + pull.x;
    jump(goal);
    at.set(goal);
    pull.x = here - goal;
    pull.v = speed;
    pull.to = 0;
    if (still) {
      pull.set(0);
      room.draw();
    }
  }

  // ---- swiping sideways ----
  const flick = new Flick();
  let down: { id: number; x: number; y: number; from: number; axis: "" | "x" | "y" } | null = null;
  const width = () => view.W * (view.wide ? 0.62 : 0.86);
  const onDown = (e: PointerEvent) => {
    if (e.button || !e.isPrimary) return;
    down = { id: e.pointerId, x: e.clientX, y: e.clientY, from: pull.x, axis: "" };
    eat = false;
    flick.add(e);
  };
  const onMove = (e: PointerEvent) => {
    if (!down || e.pointerId !== down.id) return;
    flick.add(e);
    const dx = e.clientX - down.x;
    const dy = e.clientY - down.y;
    if (!down.axis) {
      if (Math.hypot(dx, dy) < (e.pointerType === "mouse" ? 4 : 6)) return;
      down.axis = Math.abs(dx) > Math.abs(dy) ? "x" : "y";
      if (down.axis === "x") {
        held = eat = true;
        down.x = e.clientX;
        down.from = pull.x;
        pin.setPointerCapture(e.pointerId);
        pin.dataset.held = "";
      }
    }
    if (down.axis !== "x") return;
    const want = at.x + down.from - (e.clientX - down.x) / width();
    const kept = want < 0 ? rubber(want, 0.6) : want > N - 1 ? N - 1 + rubber(want - (N - 1), 0.6) : want;
    pull.set(kept - at.x);
    air(Math.min(1, Math.abs(flick.speed(e.timeStamp).x) / 2500), (e.clientX / view.W) * 1.2 - 0.6);
  };
  const onUp = (e: PointerEvent) => {
    if (!down || e.pointerId !== down.id) return;
    const was = down;
    down = null;
    if (was.axis !== "x") return;
    held = false;
    delete pin.dataset.held;
    // The browser took the finger away: nothing was thrown.
    const speed = e.type === "pointercancel" ? 0 : -flick.speed(e.timeStamp).x / width();
    const here = at.x + pull.x;
    const start = Math.round(at.x);
    const goal = Math.round(here + clamp(project(speed, 0.994), -0.9, 0.9));
    const next = clamp(goal, start - 1, start + 1);
    if (next < 0 || next > N - 1) play("end");
    else if (next !== start) play("swipe", { speed: Math.min(1, Math.abs(speed) / 4), pan: Math.sign(speed) * 0.4 });
    go(next, speed);
  };
  pin.addEventListener("pointerdown", onDown);
  pin.addEventListener("pointermove", onMove);
  pin.addEventListener("pointerup", onUp);
  pin.addEventListener("pointercancel", onUp);
  const onClick = (e: MouseEvent) => {
    // Keyboard clicks have no detail and always count.
    if (!eat || !e.detail) return;
    eat = false;
    e.stopPropagation();
    e.preventDefault();
  };
  // Safari would otherwise start scrolling half way through a slanted swipe.
  const onTouch = (e: TouchEvent) => void (held && e.cancelable && e.preventDefault());
  const onDragStart = (e: Event) => e.preventDefault();
  pin.addEventListener("click", onClick, true);
  pin.addEventListener("touchmove", onTouch, { passive: false });
  pin.addEventListener("dragstart", onDragStart);

  // ---- every frame ----
  const p = new THREE.Vector3();
  /** How long the page has been standing still. */
  let quiet = 0;
  let before = 0;
  const stop = room.each((dt, t) => {
    const page = raw();
    quiet = Math.abs(page - before) < 0.0004 ? quiet + dt : 0;
    before = page;
    at.to = rest(page);
    if (still) at.set(Math.round(at.to));
    else at.step(dt || 1e-6);
    if (!held && !still) pull.step(dt || 1e-6);
    const x = at.x + pull.x;
    const lead = clamp(Math.round(x), 0, N - 1);
    const moving = held || Math.abs(at.v) + Math.abs(pull.v) > 0.3;
    const a = clamp(Math.floor(x), 0, N - 1);
    const b = Math.min(a + 1, N - 1);
    const f = clamp(x - a, 0, 1);
    // Between two sets the lamps go down and come up again in the next colour.
    const dark = 1 - Math.abs(f * 2 - 1);
    room.light(acts[a]!.slug, acts[b]!.slug, smoothstep(f, 0.38, 0.62), 1 - 0.62 * dark * dark);
    if (lead !== current) {
      if (current >= 0) {
        tick();
        play("light", { pan: lead > current ? 0.25 : -0.25 });
      }
      current = lead;
      onAct(lead);
    }
    for (const s of sets) {
      const d = s.i - x;
      const near = room.warming.on || Math.abs(d) < 1.35;
      s.root.visible = s.wall.visible = near;
      if (Math.abs(d) >= 0.75 || still) s.film.pause();
      else if (!moving) s.film.play(pin);
      if (!near) continue;
      const far = Math.min(Math.abs(d), 1.4);
      s.lit += (1 - smoothstep(far, 0.15, 0.75) - s.lit) * (1 - Math.exp(-dt * 9));
      if (still) s.lit = far < 0.5 ? 1 : 0;
      s.film.step(dt, 0.12 + 0.88 * s.lit, moving, quiet > 0.12);
      const me = s.i === lead ? 1 : 0;
      s.lean.x.to = me * room.look.x.x;
      s.lean.y.to = me * room.look.y.x;
      s.lean.x.step(dt || 1e-6);
      s.lean.y.step(dt || 1e-6);
      const float = still ? 0 : Math.sin(t * 0.7 + s.i * 1.7);
      const run = view.wide ? view.w * 1.02 : view.w * 1.25;
      s.root.position.set(d * run, 0, -far * far * 1.5);
      s.film.root.position.copy(s.spot);
      const yaw = (view.wide ? -0.16 : -0.05) + s.lean.x.x * 0.13 - d * 0.85;
      s.film.root.rotation.set(0, yaw, 0);
      if (me) {
        room.paint.foot.value[0]!.set(s.root.position.x + s.spot.x, s.spot.z, s.film.w / 2, 0.1);
        room.paint.turn.value[0] = -yaw;
        s.film.corners(room.paint.quad.value);
        room.paint.tGlow.value = s.film.edge.value;
        room.paint.glow.value = 1.5 * s.lit;
        room.paint.wash.value.x = s.spot.x - s.film.w * 0.1 + s.root.position.x;
      }
      s.wall.position.x = s.home.x + d * run * 1.55;
      const ink = s.wall.material;
      ink.color.copy(s.label);
      ink.emissive.copy(s.label);
      ink.emissiveIntensity = 0.05 + 0.2 * s.lit;
      ink.opacity = 1 - smoothstep(far, 0.35, 0.8);
      if (s.thing) {
        s.burst = Math.max(0, s.burst - dt * 1.6);
        const { root } = s.thing;
        const [bx, by] = [s.film.w / 2, s.film.h / 2];
        root.scale.setScalar(s.scale);
        const spin = still ? 0 : t;
        if (s.act.slug === "titiket") {
          root.position.set(view.wide ? s.spot.x - bx * 0.62 : 0, room.floor + (view.wide ? 0.68 : 0.62), view.wide ? 1.7 : 1.9);
          root.rotation.set(view.wide ? 0.3 : 0.42, spin * 0.1 + x * 2.2 + s.lean.x.x * 0.5, 0);
        } else {
          // It hovers just above the floor, in front of a corner of the block.
          root.position.set(s.spot.x - bx * (view.wide ? 1.02 : 0.8), room.floor + (s.act.slug === "lumi-lite" ? 0.5 : 0.8) * s.scale + 0.1 + float * 0.04, 0.72);
          const flat = s.thing.flat;
          root.rotation.set(-0.12 - s.lean.y.x * 0.2 + (flat ? 0 : Math.sin(spin * 0.5) * 0.1), (flat ? 0.18 : 0.42) + s.lean.x.x * 0.4 - d * 1.4 + (flat ? Math.sin(spin * 0.6) * 0.16 : Math.sin(spin * 0.4) * 0.28), s.act.slug === "putaranfile" ? spin * 0.1 + x * 1.4 : float * 0.04);
        }
        s.thing.act({ t: spin, awake: me === 1 && room.pointer.inside, held: false, burst: s.burst, look: { x: room.look.x.x, y: room.look.y.x } });
      }
      // The link over the block follows its corners, so the whole thing can be tapped and tabbed to.
      const door = doors[s.i];
      if (door && me) {
        let [l, r, u, o] = [9e9, -9e9, 9e9, -9e9];
        for (const [cx, cy] of [[-1, -1], [1, -1], [1, 1], [-1, 1]] as const) {
          p.set((cx * s.film.w) / 2, (cy * s.film.h) / 2, 0.09);
          s.film.root.updateWorldMatrix(true, false);
          p.applyMatrix4(s.film.root.matrixWorld).project(room.camera);
          const [X, Y] = [((p.x + 1) / 2) * view.W, ((1 - p.y) / 2) * view.H];
          [l, r, u, o] = [Math.min(l, X), Math.max(r, X), Math.min(u, Y), Math.max(o, Y)];
        }
        door.style.transform = `translate(${l.toFixed(1)}px, ${u.toFixed(1)}px)`;
        door.style.width = `${(r - l).toFixed(1)}px`;
        door.style.height = `${(o - u).toFixed(1)}px`;
      }
    }
  });
  const unwheel = wheelSteps({ track, pin, count: N, go });
  room.sleep(() => sets.forEach((s) => s.film.pause()));
  await Promise.all(sets.flatMap((s) => [s.thing?.loaded, s.film.loaded]));
  // Cut to size first, then warm up: the other way round, everything is new again.
  room.resize();
  await Promise.all(drawn);
  await room.warm().catch(() => {});
  if (still) window.addEventListener("scroll", room.draw, { passive: true });
  else room.start();

  return {
    go,
    destroy() {
      stop();
      unwheel();
      window.removeEventListener("scroll", room.draw);
      pin.removeEventListener("pointerdown", onDown);
      pin.removeEventListener("pointermove", onMove);
      pin.removeEventListener("pointerup", onUp);
      pin.removeEventListener("pointercancel", onUp);
      pin.removeEventListener("click", onClick, true);
      pin.removeEventListener("touchmove", onTouch);
      pin.removeEventListener("dragstart", onDragStart);
      for (const s of sets) {
        s.wide.destroy();
        if (s.tall !== s.wide) s.tall.destroy();
        s.thing?.destroy?.();
      }
      room.destroy();
    },
  };
}
