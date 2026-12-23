import {
  DoubleSide,
  LinearFilter,
  LinearMipmapLinearFilter,
  LinearSRGBColorSpace,
  Mesh,
  NoColorSpace,
  PerspectiveCamera,
  PlaneGeometry,
  Raycaster,
  Scene,
  ShaderMaterial,
  Sphere,
  type Texture,
  TextureLoader,
  Vector2,
  Vector3,
  VideoTexture,
  WebGLRenderer,
} from "three";
import { fragmentShader, vertexShader } from "./card-shader";
import { createRibbonPath, type RibbonPath } from "./ribbon-path";

export type HeroCard = { slug: string; title: string; poster: string; video?: string };

type Options = {
  canvas: HTMLCanvasElement;
  stage: HTMLElement;
  track: HTMLElement;
  /** DOM boxes the cards land in. Layout stays in CSS and the scene follows it. */
  slots: HTMLElement[];
  cards: HeroCard[];
  onFrame(progress: number): void;
  onLand(index: number, landed: boolean): void;
  onPoint(index: number | null, x: number, y: number): void;
  onOpen(index: number): void;
  onFail(): void;
};

export type HeroEngine = { destroy(): void };

const ASPECT = 1144 / 720;
const CARD_W = 2.15;
const CARD_H = CARD_W / ASPECT;
const STEP = CARD_W + 0.07;
const COLS = 28;
const ROWS = 2;
const SHEET_Z = 8;
/** Distance a card keeps travelling along the rail while it peels into its slot. */
const FLY = 5.5;
/** Scroll progress at which the last card has landed. */
export const LANDED_AT = 0.84;

const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const smooth = (t: number) => t * t * t * (t * (t * 6 - 15) + 10);
const settle = (t: number) => 1 - (1 - t) ** 4;

type Slot = { x: number; y: number; w: number; h: number; radius: number };

type CardState = {
  card: HeroCard;
  mesh: Mesh<PlaneGeometry, ShaderMaterial>;
  textures: Texture[];
  video: HTMLVideoElement | null;
  frames: VideoTexture | null;
  shownAt: number;
  depth: number;
  landed: boolean;
  hover: number;
};

export function mountHero(options: Options): HeroEngine {
  const { canvas, stage, track, slots, cards, onFrame, onLand, onPoint, onOpen, onFail } = options;

  const renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true });
  renderer.setClearColor(0, 0);
  renderer.outputColorSpace = LinearSRGBColorSpace;

  const scene = new Scene();
  const camera = new PerspectiveCamera(35, 1, 0.1, 60);
  const loader = new TextureLoader();
  const abort = new AbortController();
  const listen = { signal: abort.signal, passive: true } as const;

  const compact = window.matchMedia("(max-width: 760px)").matches;
  const maxPlaying = compact ? 2 : 8;

  let path: RibbonPath;
  let tanX = 1;
  let tanY = 1;
  let layout: Slot[] = [];
  let progress = 0;
  let target = 0;
  let visible = true;
  let destroyed = false;
  let last = 0;
  let sinceMedia = 1;
  let autoplay = true;
  const born = performance.now();

  const shelf = document.createElement("div");
  shelf.setAttribute("aria-hidden", "true");
  shelf.style.cssText =
    "position:absolute;left:0;top:0;width:1px;height:1px;overflow:hidden;opacity:0.01;pointer-events:none";
  stage.append(shelf);

  /* ---------- cards ---------- */

  function setMap(state: CardState, texture: Texture, width: number, height: number) {
    const uniforms = state.mesh.material.uniforms;
    const ratio = width / height;
    uniforms.cover!.value.set(ratio > ASPECT ? ASPECT / ratio : 1, ratio > ASPECT ? 1 : ratio / ASPECT);
    uniforms.map!.value = texture;
    uniforms.ready!.value = 1;
  }

  const states: CardState[] = cards.map((card, i) => {
    const geometry = new PlaneGeometry(1, 1, COLS, ROWS);
    // Vertices are rewritten every frame, so culling and picking use one large sphere.
    geometry.boundingSphere = new Sphere(new Vector3(), 1e4);
    const material = new ShaderMaterial({
      vertexShader,
      fragmentShader,
      transparent: true,
      side: DoubleSide,
      uniforms: {
        map: { value: null },
        cover: { value: new Vector2(1, 1) },
        aspect: { value: ASPECT },
        radius: { value: 0.03 },
        ready: { value: 0 },
        flat_: { value: 0 },
        seed: { value: i * 1.7 + 0.4 },
        time: { value: 0 },
      },
    });
    const mesh = new Mesh(geometry, material);
    mesh.frustumCulled = false;
    mesh.visible = false;
    scene.add(mesh);

    const state: CardState = { card, mesh, textures: [], video: null, frames: null, shownAt: -1, depth: 0, landed: false, hover: 0 };

    loader.load(card.poster, (texture) => {
      if (destroyed) return texture.dispose();
      texture.colorSpace = NoColorSpace;
      texture.minFilter = LinearMipmapLinearFilter;
      state.textures.push(texture);
      if (material.uniforms.ready!.value === 0) {
        const image = texture.image as HTMLImageElement;
        setMap(state, texture, image.naturalWidth, image.naturalHeight);
      }
    });
    return state;
  });

  function createVideo(state: CardState, src: string) {
    const video = document.createElement("video");
    // Attributes as well as properties: iOS checks the markup before it allows inline autoplay.
    for (const name of ["muted", "loop", "playsinline", "webkit-playsinline"]) video.setAttribute(name, "");
    video.muted = true;
    video.playsInline = true;
    video.preload = "auto";
    video.src = src;
    // Safari only advances frames for videos that are in the document.
    shelf.append(video);
    video.addEventListener(
      "loadeddata",
      () => {
        if (destroyed) return;
        const texture = new VideoTexture(video);
        texture.colorSpace = NoColorSpace;
        texture.minFilter = LinearFilter;
        texture.generateMipmaps = false;
        state.textures.push(texture);
        state.frames = texture;
        setMap(state, texture, video.videoWidth, video.videoHeight);
      },
      { once: true, signal: abort.signal },
    );
    state.video = video;
    return video;
  }

  /** Low Power Mode refuses autoplay. Keep the posters and try again after a tap. */
  function play(video: HTMLVideoElement) {
    video.play().catch((error: unknown) => {
      if (error instanceof DOMException && error.name === "NotAllowedError") autoplay = false;
    });
  }

  /** Only the nearest cards decode video. Everything else holds its last frame. */
  function updateMedia() {
    if (!autoplay) return;
    const wanted = new Set(
      visible
        ? states
            .filter((s) => s.mesh.visible && s.card.video && s.depth < 17)
            .sort((a, b) => a.depth - b.depth)
            .slice(0, maxPlaying)
        : [],
    );
    for (const state of states) {
      if (wanted.has(state)) {
        const video = state.video ?? createVideo(state, state.card.video!);
        if (video.paused) play(video);
      } else if (state.video && !state.video.paused) {
        state.video.pause();
      }
    }
  }

  /* ---------- layout ---------- */

  function measure() {
    const box = stage.getBoundingClientRect();
    if (box.width === 0 || box.height === 0) return;
    const aspect = box.width / box.height;
    // Hold the horizontal angle on wide screens and widen the vertical one on phones.
    tanX = aspect > 1 ? 0.56 : 0.36;
    tanY = tanX / aspect;
    camera.aspect = aspect;
    camera.fov = (Math.atan(tanY) * 360) / Math.PI;
    camera.updateProjectionMatrix();
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, compact ? 1.5 : 2));
    renderer.setSize(box.width, box.height, false);
    path = createRibbonPath(tanX, tanY);

    const worldW = 2 * SHEET_Z * tanX;
    const worldH = 2 * SHEET_Z * tanY;
    layout = slots.map((slot) => {
      const r = slot.getBoundingClientRect();
      return {
        x: ((r.left + r.width / 2 - box.left) / box.width - 0.5) * worldW,
        y: (0.5 - (r.top + r.height / 2 - box.top) / box.height) * worldH,
        w: (r.width / box.width) * worldW,
        h: (r.height / box.height) * worldH,
        radius: 6 / r.height,
      };
    });
  }

  function readScroll() {
    const distance = track.offsetHeight - stage.offsetHeight;
    target = distance > 0 ? clamp01(-track.getBoundingClientRect().top / distance) : 0;
  }

  /* ---------- pose ---------- */

  const point = new Vector3();
  const tangent = new Vector3();
  const up = new Vector3();
  const worldUp = new Vector3(0, 1, 0);
  const pointer = { x: 0, y: 0, inside: false };
  const look = { x: 0, y: 0 };
  let hovered: number | null = null;

  function pose(state: CardState, index: number, head: number, dt: number) {
    const { mesh } = state;
    const centre = head - index * STEP;
    const half = CARD_W / 2;
    mesh.visible = centre > -half;
    if (!mesh.visible) return;

    const slot = layout[index]!;
    const fly = clamp01((centre - path.peelAt) / FLY);
    const q = settle(smooth(fly));
    const landed = fly > 0.9;
    if (landed !== state.landed) {
      state.landed = landed;
      onLand(index, landed);
    }

    state.hover = lerp(state.hover, hovered === index && fly === 1 ? 1 : 0, 1 - Math.exp(-dt * 10));
    const tiltX = state.hover * look.y * 0.1;
    const tiltY = state.hover * look.x * 0.12;

    const position = mesh.geometry.attributes.position!;
    let depth = 0;
    for (let ix = 0; ix <= COLS; ix++) {
      const lu = ix / COLS - 0.5;
      path.sample(centre + lu * CARD_W, point, tangent);
      up.copy(worldUp).addScaledVector(tangent, -worldUp.dot(tangent)).normalize();
      depth -= point.z;
      for (let iy = 0; iy <= ROWS; iy++) {
        const lv = 0.5 - iy / ROWS;
        const flatX = lu * slot.w;
        const flatY = lv * slot.h;
        position.setXYZ(
          iy * (COLS + 1) + ix,
          lerp(point.x + up.x * lv * CARD_H, slot.x + flatX, q),
          lerp(point.y + up.y * lv * CARD_H, slot.y + flatY, q),
          lerp(point.z + up.z * lv * CARD_H, -SHEET_Z + state.hover * 0.28 + flatX * tiltY - flatY * tiltX, q),
        );
      }
    }
    position.needsUpdate = true;
    state.depth = lerp(depth / (COLS + 1), SHEET_Z, q);
    mesh.renderOrder = -state.depth - state.hover;

    const uniforms = mesh.material.uniforms;
    uniforms.flat_!.value = q;
    uniforms.radius!.value = lerp(0.03, slot.radius, q);
    uniforms.aspect!.value = lerp(ASPECT, slot.w / slot.h, q);
    uniforms.time!.value = last / 1000;

    // Covers browsers that skip requestVideoFrameCallback for tiny videos.
    if (state.frames && state.video && state.video.currentTime !== state.shownAt) {
      state.shownAt = state.video.currentTime;
      state.frames.needsUpdate = true;
    }
  }

  /* ---------- pointer ---------- */

  const raycaster = new Raycaster();
  const ndc = new Vector2();
  const hoverable = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

  function pick(): number | null {
    ndc.set(pointer.x, pointer.y);
    raycaster.setFromCamera(ndc, camera);
    const hits = raycaster.intersectObjects(
      states.filter((s) => s.mesh.visible).map((s) => s.mesh),
      false,
    );
    const hit = hits[0];
    return hit ? states.findIndex((s) => s.mesh === hit.object) : null;
  }

  const place = (event: PointerEvent | MouseEvent) => {
    const box = stage.getBoundingClientRect();
    pointer.x = ((event.clientX - box.left) / box.width) * 2 - 1;
    pointer.y = 1 - ((event.clientY - box.top) / box.height) * 2;
    return box;
  };

  if (hoverable) {
    stage.addEventListener(
      "pointermove",
      (event) => {
        const box = place(event);
        pointer.inside = true;
        onPoint(hovered, event.clientX - box.left, event.clientY - box.top);
      },
      listen,
    );
    stage.addEventListener(
      "pointerleave",
      () => {
        pointer.inside = false;
        hovered = null;
        onPoint(null, 0, 0);
      },
      listen,
    );
  }
  stage.addEventListener(
    "click",
    (event) => {
      if ((event.target as Element).closest("a, button")) return;
      place(event);
      const index = pick();
      if (index !== null) onOpen(index);
    },
    { signal: abort.signal },
  );

  /* ---------- loop ---------- */

  function frame(now: number) {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    progress += (target - progress) * (1 - Math.exp(-dt * 7));
    if (Math.abs(target - progress) < 0.00005) progress = target;

    const steer = 1 - Math.exp(-dt * 5);
    look.x = lerp(look.x, pointer.inside ? pointer.x : 0, steer);
    look.y = lerp(look.y, pointer.inside ? pointer.y : 0, steer);
    const loose = 1 - clamp01(progress / LANDED_AT) ** 3;
    camera.rotation.set(look.y * 0.022 * loose, -look.x * 0.03 * loose, 0);

    const entrance = 1 - settle(clamp01((now - born) / 1900));
    const drift = Math.sin((now - born) / 2600) * 0.22 * (1 - clamp01(progress * 6));
    const end = path.peelAt + (states.length - 1) * STEP + FLY;
    const head = lerp(path.openAt, end, clamp01(progress / LANDED_AT)) - entrance * 7 + drift;
    states.forEach((state, i) => pose(state, i, head, dt));

    if (pointer.inside) {
      const next = pick();
      if (next !== hovered) {
        hovered = next;
        const box = stage.getBoundingClientRect();
        onPoint(next, ((pointer.x + 1) / 2) * box.width, ((1 - pointer.y) / 2) * box.height);
      }
    }

    sinceMedia += dt;
    if (sinceMedia > 0.2) {
      sinceMedia = 0;
      updateMedia();
    }

    onFrame(progress);
    renderer.render(scene, camera);
  }

  const setRunning = () => {
    const run = visible && !document.hidden && !destroyed;
    last = performance.now();
    renderer.setAnimationLoop(run ? frame : null);
    if (!run) for (const state of states) state.video?.pause();
  };

  canvas.addEventListener(
    "webglcontextlost",
    (event) => {
      event.preventDefault();
      onFail();
    },
    { signal: abort.signal },
  );
  window.addEventListener("pointerup", () => (autoplay = true), listen);
  window.addEventListener("scroll", readScroll, listen);
  document.addEventListener("visibilitychange", setRunning, listen);

  const resize = new ResizeObserver(() => {
    measure();
    readScroll();
  });
  resize.observe(stage);
  for (const slot of slots) resize.observe(slot);

  const presence = new IntersectionObserver(([entry]) => {
    visible = entry?.isIntersecting ?? true;
    setRunning();
  });
  presence.observe(stage);

  measure();
  readScroll();
  progress = target;
  setRunning();

  return {
    destroy() {
      destroyed = true;
      abort.abort();
      resize.disconnect();
      presence.disconnect();
      renderer.setAnimationLoop(null);
      for (const { mesh, textures, video } of states) {
        if (video) {
          video.pause();
          video.removeAttribute("src");
          video.load();
        }
        for (const texture of textures) texture.dispose();
        mesh.geometry.dispose();
        mesh.material.dispose();
      }
      shelf.remove();
      scene.clear();
      renderer.dispose();
    },
  };
}
