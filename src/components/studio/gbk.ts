import * as THREE from "three";

/**
 * The building around the seats: Gelora Bung Karno in concrete, with the measurements titiket.com uses for it
 * (app/static/data/gbk_geometry_spec.json in its repository). Metres, y up, the stage at negative z. The real roof
 * covers every seat; here only its outer edge is built, so the seats can be seen.
 */

/** An ellipse at one height. `shade` darkens what the sky doesn’t reach. */
type Ring = { rx: number; rz: number; y: number; shade?: number };

const at = (rx: number, rz: number, y: number, shade = 1): Ring => ({ rx, rz, y, shade });

/** A surface through a row of rings. Every band has its own edges, so concrete stays crisp. */
function loft(rings: Ring[], around: number, fold?: (i: number, ring: number) => number) {
  const position: number[] = [];
  const color: number[] = [];
  const index: number[] = [];
  for (let k = 0; k < rings.length - 1; k++) {
    const base = position.length / 3;
    for (let i = 0; i <= around; i++) {
      const a = (i / around) * Math.PI * 2;
      for (const j of [k, k + 1]) {
        const { rx, rz, y, shade = 1 } = rings[j]!;
        position.push(Math.sin(a) * rx, y + (fold?.(i, j) ?? 0), -Math.cos(a) * rz);
        color.push(shade, shade, shade);
      }
    }
    for (let i = 0; i < around; i++) {
      const p = base + i * 2;
      index.push(p, p + 1, p + 2, p + 1, p + 3, p + 2);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(position, 3));
  g.setAttribute("color", new THREE.Float32BufferAttribute(color, 3));
  g.setIndex(index);
  const flat = fold ? g.toNonIndexed() : g;
  flat.computeVertexNormals();
  return flat;
}

const PILLARS = 72;
/** The four beams that tie the pillars together. */
const BEAMS = [5.4, 14.5, 24.4, 35.2];
/** The spiral ramps, eight of them, where the crowd walks up. */
const RAMPS = [[118.3, 65.1], [49, 157.1], [-49, 157.1], [-118.3, 65.1], [-118.3, -65.1], [-49, -157.1], [49, -157.1], [118.3, -65.1]] as const;

export function gbk({ fine = true }: { fine?: boolean } = {}) {
  const root = new THREE.Group();
  const around = fine ? 144 : 72;
  const paint = (color: string, roughness: number, more: THREE.MeshStandardMaterialParameters = {}) => new THREE.MeshStandardMaterial({ color, roughness, vertexColors: true, side: THREE.DoubleSide, forceSinglePass: true, envMapIntensity: 0.6, ...more });
  const concrete = paint("#b9b1a2", 0.86);
  const wall = paint("#6f695f", 0.94);
  const add = (geometry: THREE.BufferGeometry, material: THREE.Material) => {
    const mesh = new THREE.Mesh(geometry, material);
    mesh.receiveShadow = true;
    root.add(mesh);
    return mesh;
  };

  // ---- the two tiers, step by step, and the walkway between them ----
  const stands: Ring[] = [at(77.2, 103.8, 0.3, 0.55), at(77.2, 103.8, 5.6), at(78.2, 105, 5.6), at(78.2, 105, 4.1, 0.7)];
  const tier = (rx: number, rz: number, y: number, dx: number, dz: number, rows: number) => {
    const by = fine ? 1 : 3;
    for (let r = 0; r < rows; r += by) stands.push(at(rx + (r - 0.5) * dx, rz + (r - 0.5) * dz, y - 0.5 + r * 0.5, 0.8), at(rx + (r + by - 0.5) * dx, rz + (r + by - 0.5) * dz, y - 0.5 + r * 0.5));
  };
  tier(79.8, 107.5, 4.6, 0.9, 1.24, 22);
  stands.push(at(99.6, 134.8, 16.4, 0.7), at(100.4, 135.8, 16.4, 0.6), at(100.4, 135.8, 24.4, 0.26), at(95, 128.7, 24.8, 0.4), at(94.8, 128.5, 27.8), at(96, 130, 27.8), at(96, 130, 26.3, 0.7));
  tier(97.4, 132, 26.8, 0.88, 1.19, 13);
  stands.push(at(109, 147.6, 36.2, 0.85), at(118, 159.4, 36.2), at(118, 159.4, 35, 0.8));
  add(loft(stands, around), concrete);

  // ---- outside: a wall in the shade, pillars in front of it, four beams around ----
  add(loft([at(113, 153.5, 35.6, 0.5), at(113, 153.5, 24.4, 0.85), at(113, 153.5, 5.4, 0.7), at(113, 153.5, 0, 0.45)], around), wall);
  const pillar = new THREE.BoxGeometry(2.2, 36.4, 5.4).translate(0, 18, 0);
  pillar.setAttribute("color", new THREE.Float32BufferAttribute(new Array(pillar.attributes.position!.count * 3).fill(1), 3));
  const pillars = new THREE.InstancedMesh(pillar, concrete, PILLARS);
  const o = new THREE.Object3D();
  for (let i = 0; i < PILLARS; i++) {
    const a = ((i + 0.5) / PILLARS) * Math.PI * 2;
    o.position.set(Math.sin(a) * 116.2, 0, -Math.cos(a) * 157.4);
    o.rotation.y = Math.atan2(Math.sin(a) / 116.2, -Math.cos(a) / 157.4);
    o.updateMatrix();
    pillars.setMatrixAt(i, o.matrix);
  }
  pillars.receiveShadow = true;
  root.add(pillars);
  for (const y of BEAMS) add(loft([at(114, 155, y + 0.9, 0.9), at(119.6, 161, y + 0.9), at(119.6, 161, y - 0.9, 0.92), at(114, 155, y - 0.9, 0.5)], around), concrete);

  // ---- the edge of the roof: 72 folds, up and down ----
  const fold = (i: number, ring: number) => (i % 2 ? (ring ? 3.2 : 2.6) : 0);
  add(loft([at(109.6, 148.6, 38), at(122.4, 165.8, 38.8)], PILLARS * 2, fold), paint("#dfe3e2", 0.38, { metalness: 0.25, envMapIntensity: 0.9 }));
  add(loft([at(122.4, 165.8, 38.8), at(122.2, 165.6, 36.6, 0.7)], PILLARS * 2, (i, ring) => (ring ? 0 : i % 2 ? 3.2 : 0)), concrete);

  // ---- the ramps ----
  const turns = 7;
  const slab = new THREE.CylinderGeometry(7.4, 7.4, 1.3, fine ? 28 : 16);
  const core = new THREE.CylinderGeometry(3.4, 3.4, 25, fine ? 20 : 12).translate(0, 12.5, 0);
  for (const g of [slab, core]) g.setAttribute("color", new THREE.Float32BufferAttribute(new Array(g.attributes.position!.count * 3).fill(1), 3));
  const slabs = new THREE.InstancedMesh(slab, concrete, RAMPS.length * turns);
  const cores = new THREE.InstancedMesh(core, wall, RAMPS.length);
  RAMPS.forEach(([x, z], i) => {
    // A little further out than the plan says, or the pillars would run through them.
    const [px, pz] = [x * 1.05, z * 1.05];
    cores.setMatrixAt(i, new THREE.Matrix4().makeTranslation(px, 0, pz));
    for (let t = 0; t < turns; t++) slabs.setMatrixAt(i * turns + t, new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(0.05, t * 0.9, 0)).setPosition(px, 2.2 + t * 3.7, pz));
  });
  slabs.receiveShadow = cores.receiveShadow = true;
  root.add(slabs, cores);

  // ---- what it all stands on, closed underneath ----
  add(loft([at(76, 102.4, 0.25, 0.8), at(134, 176, 0.25), at(135.4, 177.4, -1.2), at(135.4, 177.4, -6.5, 0.8), at(126, 168, -10, 0.5), at(60, 80, -12, 0.42), at(0.1, 0.1, -12, 0.4)], around), concrete);

  // ---- the running track and the grass ----
  add(loft([at(77.2, 103.8, 0.5, 0.85), at(55.2, 79.2, 0.5)], around), paint("#a8432c", 0.86));
  add(loft([at(55.2, 79.2, 0.56), at(0.1, 0.1, 0.56)], around), paint("#1f6a47", 0.94));
  return root;
}

/** Which price category sits where, per ten degrees from behind the stage and clockwise: lower tier, then upper. */
const LOWER = [-1, -1, 15, 14, 14, 12, 3, 3, 1, 1, 4, 4, 4, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 2, 2, 2, 2, 2, 2, 2, 11, 13, 13, 15, -1, -1];
const UPPER = [-1, -1, 15, 14, 14, 12, 7, 7, 7, 7, 7, 7, 7, 7, 9, 9, 9, 10, 10, 8, 8, 8, 6, 6, 6, 6, 6, 6, 6, 6, 11, 13, 13, 15, -1, -1];
const PAINT: Record<number, string> = { 1: "#1F45FF", 2: "#F58220", 3: "#F58220", 4: "#F58220", 5: "#007A87", 6: "#2EB100", 7: "#2EB100", 8: "#EE1C2E", 9: "#EE1C2E", 10: "#00B5E2", 11: "#8EE000", 12: "#8EE000", 13: "#9A9AAE", 14: "#9A9AAE", 15: "#DDE3E1" };

/** The same stands for a small object: a couple of thousand blocks in the same colours instead of every seat. */
export function blocks() {
  const spots: THREE.Matrix4[] = [];
  const colors: THREE.Color[] = [];
  const o = new THREE.Object3D();
  const white = new THREE.Color("#ffffff");
  const tier = (rx: number, rz: number, y: number, dx: number, dz: number, rows: number, map: number[]) => {
    for (let r = 0.5; r < rows; r += 2.2) {
      const [a, b] = [rx + r * dx, rz + r * dz];
      const n = Math.round((Math.PI * (a + b)) / 5.4);
      for (let i = 0; i < n; i++) {
        const deg = ((i + 0.5) / n) * 360;
        const kind = map[Math.floor(deg / 10)]!;
        // An aisle every fifteen degrees, where the stairs are.
        if (kind < 0 || Math.abs(((deg + 7.5) % 15) - 7.5) < 0.9) continue;
        const t = (deg * Math.PI) / 180;
        o.position.set(Math.sin(t) * a, y + r * 0.5 + 0.7, -Math.cos(t) * b);
        o.rotation.y = Math.atan2(-o.position.x, -o.position.z);
        o.updateMatrix();
        spots.push(o.matrix.clone());
        colors.push(new THREE.Color(PAINT[kind]!).lerp(white, 0.14));
      }
    }
  };
  tier(79.8, 107.5, 4.6, 0.9, 1.24, 22, LOWER);
  tier(97.4, 132, 26.8, 0.88, 1.19, 13, UPPER);
  return { spots, colors };
}
