import * as THREE from "three";

/** A small photo studio: soft boxes and black cards, which is what makes glass and metal readable. */
export function studio(renderer: THREE.WebGLRenderer) {
  const scene = new THREE.Scene();
  const sky = new THREE.Mesh(
    new THREE.SphereGeometry(20, 32, 16),
    new THREE.ShaderMaterial({
      side: THREE.BackSide,
      vertexShader: "varying vec3 p; void main() { p = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
      fragmentShader: "varying vec3 p; void main() { gl_FragColor = vec4(mix(vec3(0.5, 0.47, 0.44), vec3(1.05, 1.07, 1.1), smoothstep(-0.7, 0.7, p.y)), 1.0); }",
    }),
  );
  scene.add(sky);
  const card = (x: number, y: number, z: number, w: number, h: number, light: number) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color().setScalar(light), side: THREE.DoubleSide }));
    m.position.set(x, y, z);
    m.lookAt(0, 0, 0);
    scene.add(m);
  };
  card(-7, 8, 6, 7, 5, 9);
  card(9, 3, 5, 1.6, 9, 7);
  card(-10, -1, 3, 1, 8, 3.5);
  card(1, 11, -3, 10, 3, 4);
  card(4, -6, 9, 7, 2, 0.02);
  card(5, 5, 13, 9, 7, 2.1);
  card(-5, 0.5, 12, 0.9, 9, 0.05);
  card(11, -3, -4, 5, 7, 0.02);

  const cube = new THREE.WebGLCubeRenderTarget(256, { type: THREE.HalfFloatType, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter });
  new THREE.CubeCamera(0.1, 50, cube).update(renderer, scene);
  const pmrem = new THREE.PMREMGenerator(renderer);
  const soft = pmrem.fromScene(scene, 0.015).texture;
  pmrem.dispose();
  scene.traverse((n) => {
    if (n instanceof THREE.Mesh) {
      n.geometry.dispose();
      (n.material as THREE.Material).dispose();
    }
  });
  return { cube, soft };
}

export type GlassShared = { tScene: THREE.IUniform; tDepth: THREE.IUniform; tEnv: THREE.IUniform; res: THREE.IUniform<THREE.Vector2>; reach: THREE.IUniform<number> };

export type GlassLook = {
  tint: string;
  /** How much of the tint the glass soaks up, 0 to 1. */
  body: number;
  /** Colour held inside the glass itself, so violet stays violet on a yellow wall. */
  milk?: number;
  /** Depth of glass the light travels through, in world units. */
  thick: number;
  /** Spread between red and blue. */
  prism: number;
  shine?: number;
};

/** Bends the finished picture behind it, one wavelength at a time, then lays the studio on top. */
export function glassMaterial(shared: GlassShared, { tint, body, thick, prism, milk = 0, shine = 1 }: GlassLook) {
  return new THREE.ShaderMaterial({
    uniforms: { ...shared, tint: { value: new THREE.Color(tint) }, body: { value: body }, milk: { value: milk }, thick: { value: thick }, prism: { value: prism }, shine: { value: shine } },
    vertexShader: /* glsl */ `
      varying vec3 vView, vNormalV, vWorld, vNormalW;
      void main() {
        vec4 world = modelMatrix * vec4(position, 1.0);
        vec4 view = viewMatrix * world;
        vWorld = world.xyz;
        vView = view.xyz;
        vNormalV = normalMatrix * normal;
        vNormalW = mat3(modelMatrix) * normal;
        gl_Position = projectionMatrix * view;
      }`,
    fragmentShader: /* glsl */ `
      varying vec3 vView, vNormalV, vWorld, vNormalW;
      uniform highp sampler2D tScene, tDepth;
      uniform samplerCube tEnv;
      uniform vec2 res;
      uniform vec3 tint;
      uniform float reach, body, milk, thick, prism, shine;
      const int TAPS = 9;
      vec3 wave(float t) {
        return clamp(vec3(1.5 - abs(t * 4.0 - 0.6), 1.5 - abs(t * 4.0 - 2.0), 1.5 - abs(t * 4.0 - 3.4)), 0.0, 1.0);
      }
      void main() {
        if (texelFetch(tDepth, ivec2(gl_FragCoord.xy), 0).r < gl_FragCoord.z - 0.0004) discard;
        vec3 n = normalize(vNormalV);
        vec3 v = normalize(-vView);
        float facing = clamp(dot(n, v), 0.0, 1.0);
        vec2 uv = gl_FragCoord.xy / res;
        vec2 unit = vec2(res.y / res.x, 1.0) * reach / -vView.z;
        vec2 straight = -v.xy / v.z;
        float grain = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715)))) - 0.5;
        vec3 sum = vec3(0.0), weight = vec3(0.0);
        for (int i = 0; i < TAPS; i++) {
          float t = (float(i) + 0.5 + grain) / float(TAPS);
          vec3 r = refract(-v, n, 1.0 / (1.42 + prism * (t - 0.5)));
          vec2 bend = (r.xy / max(-r.z, 0.25) - straight) * thick * unit;
          vec3 w = wave(t);
          sum += w * texture2D(tScene, clamp(uv + bend, 0.001, 0.999)).rgb;
          weight += w;
        }
        vec3 through = sum / weight;
        float path = mix(1.0, 1.7, pow(1.0 - facing, 1.5));
        float light = dot(through, vec3(0.2126, 0.7152, 0.0722));
        through *= pow(mix(vec3(1.0), tint, body), vec3(path));
        through = mix(through, tint * (0.5 + 0.75 * light) + 0.05 * light, clamp(milk * path, 0.0, 0.96));

        vec3 nw = normalize(vNormalW);
        vec3 eye = normalize(vWorld - cameraPosition);
        float fresnel = 0.06 + 0.94 * pow(1.0 - facing, 4.5);
        vec3 mirror = textureCube(tEnv, reflect(eye, nw)).rgb;
        vec3 inner = textureCube(tEnv, reflect(eye, normalize(nw * vec3(-0.6, -0.6, 1.0))), 2.0).rgb;
        vec3 c = mix(through, mirror, clamp(fresnel * shine, 0.0, 1.0));
        c += inner * mix(vec3(1.0), tint, 0.7) * (0.012 + 0.17 * pow(1.0 - facing, 2.0)) * shine;
        gl_FragColor = vec4(c, 1.0);
        #include <colorspace_fragment>
      }`,
  });
}

/** Extruded shape with soft edges: flat faces stay flat, bevels stay smooth. */
export function slab(shape: THREE.Shape, depth: number, bevel: number, segments = 6, curve = 24, round = bevel) {
  const raw = new THREE.ExtrudeGeometry(shape, { depth, bevelThickness: bevel, bevelSize: round, bevelOffset: -round, bevelSegments: segments, curveSegments: curve });
  raw.translate(0, 0, -depth / 2);
  const p = raw.attributes.position!;
  const top = depth / 2 + bevel - 1e-4;
  const normals = new Map<string, THREE.Vector3[]>();
  const key = (i: number) => `${Math.round(p.getX(i) * 2e4)},${Math.round(p.getY(i) * 2e4)},${Math.round(p.getZ(i) * 2e4)}`;
  const a = new THREE.Vector3();
  const b = new THREE.Vector3();
  const c = new THREE.Vector3();
  const faces: THREE.Vector3[] = [];
  for (let i = 0; i < p.count; i += 3) {
    a.fromBufferAttribute(p, i);
    b.fromBufferAttribute(p, i + 1).sub(a);
    c.fromBufferAttribute(p, i + 2).sub(a);
    const n = b.clone().cross(c);
    faces.push(n);
    const cap = Math.abs(a.z) > top && Math.abs(b.z) < 1e-5 && Math.abs(c.z) < 1e-5;
    if (!cap) for (let k = 0; k < 3; k++) normals.set(key(i + k), [...(normals.get(key(i + k)) ?? []), n]);
  }
  const out = new Float32Array(p.count * 3);
  for (let i = 0; i < p.count; i++) {
    const own = faces[Math.floor(i / 3)]!.clone().normalize();
    const near = Math.abs(own.z) > 0.9999 ? [own] : (normals.get(key(i)) ?? [own]);
    const n = new THREE.Vector3();
    for (const f of near) if (f.clone().normalize().dot(own) > 0.55) n.add(f);
    n.normalize().toArray(out, i * 3);
  }
  raw.setAttribute("normal", new THREE.BufferAttribute(out, 3));
  return raw;
}

/**
 * Polished glass: a front and a back swelling from the same rim. `at` maps the unit square to the outline and
 * returns the point with its two outward slopes; the normals are exact, so highlights slide without a ripple.
 */
function lens(cols: number, rows: number, at: (u: number, v: number) => { x: number; y: number; z: number; nx: number; ny: number; nz: number }) {
  const position: number[] = [];
  const normal: number[] = [];
  const index: number[] = [];
  const size = (cols + 1) * (rows + 1);
  for (const side of [1, -1]) {
    for (let j = 0; j <= rows; j++) {
      for (let i = 0; i <= cols; i++) {
        const p = at(i / cols, j / rows);
        const l = Math.hypot(p.nx, p.ny, p.nz) || 1;
        position.push(p.x, p.y, p.z * side);
        normal.push(p.nx / l, p.ny / l, (p.nz / l) * side);
      }
    }
    const base = side === 1 ? 0 : size;
    for (let j = 0; j < rows; j++) {
      for (let i = 0; i < cols; i++) {
        const a = base + j * (cols + 1) + i;
        const quad = [a, a + 1, a + cols + 2, a, a + cols + 2, a + cols + 1];
        index.push(...(side === 1 ? quad.reverse() : quad));
      }
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(position, 3));
  g.setAttribute("normal", new THREE.Float32BufferAttribute(normal, 3));
  g.setIndex(index);
  return g;
}

/** More samples near the rim, where the surface curls over. */
const rimward = (t: number) => Math.sin((t - 0.5) * Math.PI);

/** One slice of a ring, soft on all four sides. */
export function ringSlice(mid: number, half: number, inner: number, outer: number, gap: number, height: number) {
  const N = 5;
  const Q = 0.42;
  const wide = (outer - inner) / 2;
  const centre = (outer + inner) / 2;
  return lens(56, 36, (u, v) => {
    const s = rimward(u);
    const t = rimward(v);
    const r = centre + t * wide;
    const h = half - gap / r;
    const a = mid + s * h;
    const S = 1 - Math.abs(s) ** N;
    const T = 1 - Math.abs(t) ** N;
    const A = Math.max(S * T, 0);
    const radial = (height * Q * N * Math.abs(t) ** (N - 1) * Math.sign(t) * S) / wide;
    const around = (height * Q * N * Math.abs(s) ** (N - 1) * Math.sign(s) * T) / (r * h);
    const c = Math.cos(a);
    const d = Math.sin(a);
    // In the corners both slopes vanish, so lean outwards.
    const lean = 1e-3;
    return { x: c * r, y: d * r, z: height * A ** Q, nx: c * (radial + lean * t) - d * (around + lean * s), ny: d * (radial + lean * t) + c * (around + lean * s), nz: A ** (1 - Q) };
  });
}

/** A pill: every point is measured from the line through its middle. */
export function pill(width: number, radius: number, height: number) {
  const N = 2.6;
  const Q = 0.46;
  const run = width / 2 - radius;
  const arc = Math.PI * radius;
  const total = 2 * arc + 4 * run;
  return lens(160, 40, (u, v) => {
    let d = u * total;
    let fx: number;
    let a: number;
    if (d < arc) [fx, a] = [run, -Math.PI / 2 + d / radius];
    else if ((d -= arc) < 2 * run) [fx, a] = [run - d, Math.PI / 2];
    else if ((d -= 2 * run) < arc) [fx, a] = [-run, Math.PI / 2 + d / radius];
    else [fx, a] = [-run + (d - arc), Math.PI * 1.5];
    const rho = Math.sin((v * Math.PI) / 2);
    const A = Math.max(1 - rho ** N, 0);
    const slope = (height * Q * N * rho ** (N - 1)) / radius;
    return { x: fx + Math.cos(a) * rho * radius, y: Math.sin(a) * rho * radius, z: height * A ** Q, nx: Math.cos(a) * slope, ny: Math.sin(a) * slope, nz: A ** (1 - Q) };
  });
}
