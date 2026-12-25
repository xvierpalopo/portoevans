import * as THREE from "three";

/** What tools/cast/build.mjs writes: Evans’ vectors, one entry per layer, with measured boxes. */
export type Cast = {
  size: number;
  layers: Record<string, { box: [number, number, number, number]; svg: string }>;
  outline?: [number, number][];
  board?: [number, number][];
  hole?: [number, number, number];
};

export const loadCast = async (name: string): Promise<Cast> => {
  const reply = await fetch(`/assets/cast/${name}.json`);
  if (!reply.ok) throw new Error(`cast ${name}: ${reply.status}`);
  return reply.json();
};

const vertex = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }`;

/** Textures hold premultiplied sRGB, straight from the vector. This keeps edges clean and colours exact. */
const read = /* glsl */ `
  vec4 art(sampler2D map, vec2 uv) {
    vec4 c = texture2D(map, uv);
    if (c.a < 0.004) return vec4(0.0);
    return vec4(sRGBTransferEOTF(vec4(c.rgb / c.a, 1.0)).rgb * c.a, c.a);
  }`;

const blending = {
  transparent: true,
  depthFunc: THREE.AlwaysDepth,
  blending: THREE.CustomBlending,
  blendSrc: THREE.OneFactor,
  blendDst: THREE.OneMinusSrcAlphaFactor,
  side: THREE.DoubleSide,
  forceSinglePass: true,
} as const;

export function artMaterial(map: THREE.Texture | null, opacity = 1, behind?: THREE.IUniform) {
  return new THREE.ShaderMaterial({
    ...blending,
    defines: behind ? { BEHIND: 1 } : {},
    uniforms: { map: { value: map }, opacity: { value: opacity }, ...(behind ? { tDepth: behind } : {}) },
    vertexShader: vertex,
    fragmentShader: /* glsl */ `
      varying vec2 vUv;
      uniform sampler2D map;
      uniform float opacity;
      #ifdef BEHIND
        uniform highp sampler2D tDepth;
      #endif
      ${read}
      void main() {
        #ifdef BEHIND
          if (texelFetch(tDepth, ivec2(gl_FragCoord.xy), 0).r < gl_FragCoord.z - 0.0004) discard;
        #endif
        gl_FragColor = art(map, vUv) * opacity;
        if (gl_FragColor.a < 0.01) discard;
        #include <colorspace_fragment>
      }`,
  });
}

/** One flat colour that still hides behind whatever stands in front of it. */
export function dotMaterial(color: string, behind?: THREE.IUniform) {
  return new THREE.ShaderMaterial({
    ...blending,
    defines: behind ? { BEHIND: 1 } : {},
    uniforms: { color: { value: new THREE.Color(color) }, ...(behind ? { tDepth: behind } : {}) },
    vertexShader: vertex,
    fragmentShader: /* glsl */ `
      uniform vec3 color;
      #ifdef BEHIND
        uniform highp sampler2D tDepth;
      #endif
      void main() {
        #ifdef BEHIND
          if (texelFetch(tDepth, ivec2(gl_FragCoord.xy), 0).r < gl_FragCoord.z - 0.0004) discard;
        #endif
        gl_FragColor = vec4(color, 1.0);
        #include <colorspace_fragment>
      }`,
  });
}

/** Sclera, pupil and a skin-coloured lid in one quad: the pupil can never leave the eye. */
function eyeMaterial(sclera: THREE.Texture, pupil: THREE.Texture, lid: string) {
  return new THREE.ShaderMaterial({
    ...blending,
    uniforms: { sclera: { value: sclera }, pupil: { value: pupil }, look: { value: new THREE.Vector2() }, lid: { value: 0 }, skin: { value: new THREE.Color(lid) } },
    vertexShader: vertex,
    fragmentShader: /* glsl */ `
      varying vec2 vUv;
      uniform sampler2D sclera, pupil;
      uniform vec2 look;
      uniform float lid;
      uniform vec3 skin;
      ${read}
      void main() {
        vec4 white = art(sclera, vUv);
        vec4 dark = art(pupil, vUv - look) * white.a;
        vec4 c = dark + white * (1.0 - dark.a);
        float x = vUv.x * 2.0 - 1.0;
        float edge = 1.12 - lid * 1.2 - (1.0 - x * x) * 0.1 * (1.0 - lid);
        float shut = smoothstep(-0.012, 0.012, vUv.y - edge) * step(0.001, lid);
        c = mix(c, vec4(skin, 1.0) * white.a, shut);
        gl_FragColor = c;
        if (c.a < 0.01) discard;
        #include <colorspace_fragment>
      }`,
  });
}

export function canvasTexture(canvas: HTMLCanvasElement) {
  const t = new THREE.CanvasTexture(canvas);
  t.premultiplyAlpha = true;
  t.colorSpace = THREE.NoColorSpace;
  t.anisotropy = 8;
  t.generateMipmaps = true;
  t.minFilter = THREE.LinearMipmapLinearFilter;
  return t;
}

export async function raster(markup: string, [x, y, w, h]: readonly number[], scale: number, soft = 0) {
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(2, Math.round(w! * scale));
  canvas.height = Math.max(2, Math.round(h! * scale));
  const body = soft
    ? `<filter id="s" x="-50%" y="-50%" width="200%" height="200%"><feColorMatrix values="0 0 0 0 0.12  0 0 0 0 0.08  0 0 0 0 0  0 0 0 1 0"/><feGaussianBlur stdDeviation="${soft}"/></filter><g filter="url(#s)">${markup}</g>`
    : markup;
  const image = new Image();
  image.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="${canvas.width}" height="${canvas.height}" viewBox="${x} ${y} ${w} ${h}" fill="none">${body}</svg>`)}`;
  await image.decode();
  canvas.getContext("2d")!.drawImage(image, 0, 0, canvas.width, canvas.height);
  return canvas;
}

type Depths = Record<string, number>;

/**
 * A character made of stacked sheets. One world unit is one unit of the original drawing, with the
 * origin at `pivot`; the caller scales the whole thing.
 */
export class Figure {
  root = new THREE.Group();
  parts: Record<string, THREE.Mesh<THREE.PlaneGeometry, THREE.ShaderMaterial>> = {};
  private textures: { texture: THREE.Texture; name: string; box: readonly number[]; soft: number }[] = [];
  private scale = 0;
  private drawing: Promise<void> = Promise.resolve();

  constructor(
    private cast: Cast,
    private pivot: readonly [number, number],
  ) {}

  private texture(name: string, box: readonly number[], soft = 0) {
    const texture = canvasTexture(Object.assign(document.createElement("canvas"), { width: 2, height: 2 }));
    this.textures.push({ texture, name, box, soft });
    return texture;
  }

  /** x and y in drawing units become a position relative to `pivot`. */
  at(x: number, y: number, z = 0, pivot = this.pivot) {
    return new THREE.Vector3(x - pivot[0], pivot[1] - y, z);
  }

  private sheet(name: string, box: readonly number[], z: number, material: THREE.ShaderMaterial, pivot: readonly [number, number]) {
    const geometry = new THREE.PlaneGeometry(box[2]!, box[3]!);
    geometry.translate(box[0]! + box[2]! / 2 - pivot[0], pivot[1] - box[1]! - box[3]! / 2, 0);
    const mesh = new THREE.Mesh(geometry, material);
    mesh.position.z = z;
    mesh.frustumCulled = false;
    // The order is part of the drawing. Left to distance, a small tilt puts the belly in front of the face.
    mesh.renderOrder = Object.keys(this.parts).length + 1;
    this.parts[name] = mesh;
    return mesh;
  }

  /** Adds layers in drawing order. */
  add(parent: THREE.Object3D, depths: Depths, pivot = this.pivot) {
    for (const [name, z] of Object.entries(depths)) {
      const { box } = this.cast.layers[name]!;
      parent.add(this.sheet(name, box, z, artMaterial(this.texture(name, box)), pivot));
    }
  }

  eye(parent: THREE.Object3D, side: "L" | "R", z: number, lid: string, pivot = this.pivot) {
    const { box } = this.cast.layers[`sclera${side}`]!;
    const material = eyeMaterial(this.texture(`sclera${side}`, box), this.texture(`pupil${side}`, box), lid);
    parent.add(this.sheet(`eye${side}`, box, z, material, pivot));
  }

  shadow(parent: THREE.Object3D, names: string[], z: number, soft: number, pivot = this.pivot) {
    const boxes = names.map((n) => this.cast.layers[n]!.box);
    const pad = soft * 3;
    const x = Math.min(...boxes.map((b) => b[0])) - pad;
    const y = Math.min(...boxes.map((b) => b[1])) - pad;
    const w = Math.max(...boxes.map((b) => b[0] + b[2])) + pad - x;
    const h = Math.max(...boxes.map((b) => b[1] + b[3])) + pad - y;
    this.cast.layers.__shadow = { box: [x, y, w, h], svg: names.map((n) => this.cast.layers[n]!.svg).join("") };
    const material = artMaterial(this.texture("__shadow", [x, y, w, h], soft), 0.2);
    material.depthWrite = false;
    parent.add(this.sheet("shadow", [x, y, w, h], z, material, pivot));
  }

  look(dx: number, dy: number) {
    for (const side of ["L", "R"]) {
      const eye = this.parts[`eye${side}`]!;
      const box = this.cast.layers[`sclera${side}`]!.box;
      (eye.material.uniforms.look!.value as THREE.Vector2).set(dx / box[2], dy / box[3]);
    }
  }

  /** Redraws every layer at `scale` device pixels per drawing unit. Resolves once the whole figure is there. */
  draw(scale: number) {
    if (Math.abs(scale - this.scale) / scale >= 0.04) {
      this.scale = scale;
      this.drawing = this.redraw(scale);
    }
    return this.drawing;
  }
  private async redraw(scale: number) {
    const sheets = await Promise.all(this.textures.map(({ name, box, soft }) => raster(this.cast.layers[name]!.svg, box, soft ? 0.5 : scale, soft)));
    if (scale !== this.scale) return this.drawing;
    // All in the same frame, so nobody ever sees a face without its eyes.
    this.textures.forEach(({ texture }, i) => {
      texture.dispose();
      texture.image = sheets[i];
      texture.needsUpdate = true;
    });
  }
}
