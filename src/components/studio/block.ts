import * as THREE from "three";
import { slab } from "@/components/head/glass";

/** Physical glass for anything in the room. `body` is how much of the colour it soaks up. */
export const clearGlass = ({ tint = "#ffffff", body = 0.3, thick = 0.4, prism = 0.2, rough = 0.03, milk = 0 }: { tint?: string; body?: number; thick?: number; prism?: number; rough?: number; milk?: number }) =>
  new THREE.MeshPhysicalMaterial({
    // Milky glass keeps its own colour in front of something black.
    color: milk ? tint : "#ffffff",
    emissive: milk ? tint : "#000000",
    emissiveIntensity: milk * 0.22,
    roughness: rough,
    transmission: 1 - milk * 0.55,
    ior: 1.47,
    thickness: thick,
    dispersion: prism * 14,
    attenuationColor: new THREE.Color(tint),
    attenuationDistance: thick * (1.6 - body) * 1.6,
    specularIntensity: 1,
    envMapIntensity: 2.4,
    clearcoat: 1,
    clearcoatRoughness: 0.02,
  });

export const rounded = (w: number, h: number, r: number) => {
  const s = new THREE.Shape();
  const [x, y] = [w / 2, h / 2];
  s.absarc(x - r, y - r, r, 0, Math.PI / 2, false);
  s.absarc(-x + r, y - r, r, Math.PI / 2, Math.PI, false);
  s.absarc(-x + r, -y + r, r, Math.PI, Math.PI * 1.5, false);
  s.absarc(x - r, -y + r, r, Math.PI * 1.5, Math.PI * 2, false);
  s.closePath();
  return s;
};

const GLOW = [16, 9] as const;

/**
 * A recording printed on the front of a thick acrylic block. The picture leaks into the edges and onto the floor,
 * the way a bright print does in real acrylic. There is no frame, no camera hole and no keyboard: it isn’t a device.
 */
export class FilmBlock {
  root = new THREE.Group();
  video: HTMLVideoElement;
  private picture = new THREE.Texture();
  private front: THREE.Mesh<THREE.BufferGeometry, THREE.MeshPhysicalMaterial>;
  private body: THREE.Mesh<THREE.BufferGeometry, THREE.MeshPhysicalMaterial>;
  private film = { value: this.picture as THREE.Texture };
  /** The picture at stamp size, for the edges of the block and the light it throws on the floor. */
  edge = { value: null as THREE.Texture | null };
  private half = { value: new THREE.Vector2(1, 1) };
  private on = { value: 1 };
  private tiny = document.createElement("canvas");
  private pen: CanvasRenderingContext2D;
  private ready = false;
  private wanted = false;
  private seen = -1;
  private since = 9;
  w = 1;
  h = 1;

  constructor(
    private src: { video: string; poster: string },
    private onPoster: () => void,
  ) {
    [this.tiny.width, this.tiny.height] = GLOW;
    this.pen = this.tiny.getContext("2d")!;
    this.edge.value = new THREE.CanvasTexture(this.tiny);
    this.picture.generateMipmaps = true;
    this.picture.minFilter = THREE.LinearMipmapLinearFilter;
    this.picture.anisotropy = 8;

    const face = new THREE.MeshPhysicalMaterial({ color: "#000", emissive: "#fff", roughness: 0.4, specularIntensity: 0.15, clearcoat: 1, clearcoatRoughness: 0.04, envMapIntensity: 0.85 });
    face.toneMapped = false;
    face.onBeforeCompile = (shader) => {
      shader.uniforms.tFilm = this.film;
      shader.uniforms.lit = this.on;
      shader.vertexShader = shader.vertexShader.replace("#include <common>", "#include <common>\nvarying vec2 vFilm;").replace("#include <begin_vertex>", "#include <begin_vertex>\nvFilm = uv;");
      shader.fragmentShader = shader.fragmentShader
        .replace("#include <common>", "#include <common>\nvarying vec2 vFilm;\nuniform sampler2D tFilm;\nuniform float lit;")
        .replace("#include <emissivemap_fragment>", "totalEmissiveRadiance = sRGBTransferEOTF(vec4(texture2D(tFilm, vFilm).rgb, 1.0)).rgb * lit;");
    };
    this.front = new THREE.Mesh(new THREE.BufferGeometry(), face);
    const acrylic = clearGlass({ body: 0.1, thick: 0.35, prism: 0.12 });
    acrylic.onBeforeCompile = (shader) => {
      Object.assign(shader.uniforms, { tEdge: this.edge, half_: this.half, lit: this.on });
      shader.vertexShader = shader.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 vAt;\nvarying vec3 vOut;").replace("#include <begin_vertex>", "#include <begin_vertex>\nvAt = position; vOut = normal;");
      shader.fragmentShader = shader.fragmentShader
        .replace("#include <common>", "#include <common>\nvarying vec3 vAt, vOut;\nuniform sampler2D tEdge;\nuniform vec2 half_;\nuniform float lit;")
        .replace(
          "#include <emissivemap_fragment>",
          "vec3 leak = sRGBTransferEOTF(vec4(texture2D(tEdge, clamp(vAt.xy / half_ * 0.47 + 0.5, 0.03, 0.97)).rgb, 1.0)).rgb;\ntotalEmissiveRadiance = leak * lit * (1.0 - vOut.z * vOut.z) * (0.42 + 1.1 * smoothstep(-0.12, 0.12, vAt.z));",
        );
    };
    acrylic.emissive.set("#ffffff");
    this.body = new THREE.Mesh(new THREE.BufferGeometry(), acrylic);
    this.front.castShadow = true;
    this.root.add(this.body, this.front);

    const v = (this.video = document.createElement("video"));
    Object.assign(v, { muted: true, loop: true, playsInline: true, preload: "none" });
    for (const name of ["muted", "playsinline", "webkit-playsinline"]) v.setAttribute(name, "");
    v.setAttribute("aria-hidden", "true");
    v.tabIndex = -1;
    // Safari only decodes videos that are part of the page.
    v.style.cssText = "position:absolute;left:0;top:0;width:2px;height:2px;opacity:0.01;pointer-events:none";
  }

  /** The still that is there before the film. Every film has two shapes, and only the one in use is downloaded. */
  loaded?: Promise<void>;
  private async still() {
    const poster = new Image();
    poster.decoding = "async";
    poster.src = this.video.poster = this.src.poster;
    try {
      await poster.decode();
    } catch {
      return;
    }
    if (this.ready) return;
    this.picture.image = poster;
    this.picture.needsUpdate = true;
    this.bleed(poster);
    this.onPoster();
  }

  /** Cuts the block to size. Corners stay round at any size, so this makes new geometry instead of scaling. */
  size(w: number, h: number, depth = 0.17) {
    this.loaded ??= this.still();
    if (Math.abs(w - this.w) < 0.002 && Math.abs(h - this.h) < 0.002) return;
    this.w = w;
    this.h = h;
    this.half.value.set(w / 2, h / 2);
    const r = Math.min(w, h) * 0.055;
    this.front.geometry.dispose();
    this.body.geometry.dispose();
    const g = new THREE.ShapeGeometry(rounded(w, h, r), 20);
    const [p, uv] = [g.attributes.position!, g.attributes.uv!];
    for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / w + 0.5, p.getY(i) / h + 0.5);
    this.front.geometry = g;
    this.front.position.z = depth / 2 + 0.004;
    this.body.geometry = slab(rounded(w + 0.02, h + 0.02, r + 0.01), depth - 0.05, 0.025, 5, 20);
  }

  /** Reads the picture at stamp size: that is all the edges and the floor need. */
  private bleed(from: CanvasImageSource) {
    this.pen.drawImage(from, 0, 0, ...GLOW);
    this.edge.value!.needsUpdate = true;
  }

  /** The four corners of the picture in the room, counter-clockwise from the lower left. */
  corners(out: THREE.Vector3[]) {
    this.root.updateWorldMatrix(true, false);
    const [x, y] = [this.w / 2, this.h / 2];
    out[0]!.set(-x, -y, 0.09).applyMatrix4(this.root.matrixWorld);
    out[1]!.set(x, -y, 0.09).applyMatrix4(this.root.matrixWorld);
    out[2]!.set(x, y, 0.09).applyMatrix4(this.root.matrixWorld);
    out[3]!.set(-x, y, 0.09).applyMatrix4(this.root.matrixWorld);
    return out;
  }

  play(host: HTMLElement) {
    if (this.wanted) return;
    this.wanted = true;
    if (!this.video.src) {
      this.video.src = this.src.video;
      host.append(this.video);
    }
    void this.video.play().catch(() => {
      // Low power mode refuses autoplay until a tap. The poster stays up until then.
      window.addEventListener("pointerup", () => this.wanted && void this.video.play().catch(() => {}), { once: true });
    });
  }
  pause() {
    if (!this.wanted) return;
    this.wanted = false;
    this.video.pause();
  }

  /**
   * Once per frame: takes a new picture from the video if there is one. `lit` is how far the lamp is up. While it is
   * `moving` past, it keeps the picture it has: nobody can tell, and a phone keeps its frames. The very first picture
   * is the expensive one, so that also waits until the page itself is `calm`.
   */
  step(dt: number, lit: number, moving = false, calm = true) {
    this.on.value = lit;
    const v = this.video;
    if (moving || !(this.ready || calm) || !this.wanted || v.readyState < 2 || v.currentTime === this.seen) return;
    this.seen = v.currentTime;
    if (!this.ready) {
      this.ready = true;
      this.picture.generateMipmaps = false;
      this.picture.minFilter = THREE.LinearFilter;
      this.picture.dispose();
      // Three.js asks the element for its size, and a video answers 0 unless it is written down.
      v.width = v.videoWidth;
      v.height = v.videoHeight;
      this.picture.image = v;
    }
    this.picture.needsUpdate = true;
    this.since += dt;
    if (this.since > 0.09) {
      this.since = 0;
      this.bleed(v);
    }
  }

  destroy() {
    this.video.pause();
    this.video.removeAttribute("src");
    this.video.load();
    this.video.remove();
    this.picture.dispose();
    this.edge.value?.dispose();
  }
}
