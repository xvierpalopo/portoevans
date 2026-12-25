import * as THREE from "three";
import type { Thing } from "@/components/head/things";

type Seats = { count: number; layout: Record<"x" | "y" | "z" | "section", { offset: number; length: number }>; quantisation: { scale: number }; sections: { index: number; color: string }[] };

/** Metres to room units: the bowl is 216 m wide in the app. */
const SCALE = 0.0118;

/**
 * Every seat of the GBK stadium, exactly where titiket.com puts it: 30,247 of them, in the colours of its own price
 * map. The positions were read out of the running app (public/assets/rekaman/titiket-seats.json says how).
 */
export function stadium(onReady: () => void): Thing {
  const root = new THREE.Group();
  const bowl = new THREE.Group();
  root.add(bowl);
  const time = { value: 0 };
  let gone = false;

  void (async () => {
    const [info, data] = await Promise.all([
      fetch("/assets/rekaman/titiket-seats.json").then((r) => r.json() as Promise<Seats>),
      fetch("/assets/rekaman/titiket-seats.bin").then((r) => r.arrayBuffer()),
    ]);
    if (gone) return;
    const { count, layout, quantisation, sections } = info;
    const read = (k: "x" | "y" | "z") => new Int16Array(data, layout[k].offset, layout[k].length);
    const [x, y, z] = [read("x"), read("y"), read("z")];
    const section = new Uint8Array(data, layout.section.offset, layout.section.length);

    // A seat from this far away is a cushion and a back: two faces, so a phone can draw all of them.
    const seat = new THREE.BufferGeometry();
    const [w, d, h] = [0.33, 0.4, 0.62];
    seat.setAttribute("position", new THREE.Float32BufferAttribute([-w, 0.35, d, w, 0.35, d, w, 0.35, -d, -w, 0.35, -d, -w, 0.35, -d, w, 0.35, -d, w, 0.35 + h, -d * 1.3, -w, 0.35 + h, -d * 1.3], 3));
    seat.setAttribute("normal", new THREE.Float32BufferAttribute([0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 0.2, 1, 0, 0.2, 1, 0, 0.2, 1, 0, 0.2, 1], 3));
    seat.setIndex([0, 1, 2, 0, 2, 3, 4, 5, 6, 4, 6, 7]);
    const paint = new THREE.MeshStandardMaterial({ roughness: 0.5, envMapIntensity: 0.7, side: THREE.DoubleSide });
    paint.onBeforeCompile = (shader) => {
      shader.uniforms.time = time;
      shader.vertexShader = shader.vertexShader
        .replace("#include <common>", "#include <common>\nuniform float time;\nvarying float vWave;")
        // A wave of light runs around the stands, the way a crowd does it.
        .replace("#include <begin_vertex>", "#include <begin_vertex>\nvec2 at = instanceMatrix[3].xz;\nfloat turn = atan(at.y, at.x) / 6.2831853;\nvWave = pow(max(0.0, 1.0 - abs(fract(turn - time * 0.09) - 0.5) * 9.0), 2.0);\ntransformed.y += vWave * 0.9;");
      shader.fragmentShader = shader.fragmentShader
        .replace("#include <common>", "#include <common>\nvarying float vWave;")
        .replace("#include <emissivemap_fragment>", "totalEmissiveRadiance = diffuseColor.rgb * (0.16 + 1.5 * vWave) + vec3(0.5) * vWave * vWave;");
    };
    const seats = new THREE.InstancedMesh(seat, paint, count);
    const colors = sections.map((s) => new THREE.Color(s.color).lerp(new THREE.Color("#dffaf5"), 0.16));
    const m = new THREE.Matrix4();
    const turn = new THREE.Quaternion();
    const up = new THREE.Vector3(0, 1, 0);
    const at = new THREE.Vector3();
    const one = new THREE.Vector3(1, 1, 1);
    const k = quantisation.scale;
    for (let i = 0; i < count; i++) {
      at.set(x[i]! * k, y[i]! * k, z[i]! * k);
      turn.setFromAxisAngle(up, Math.atan2(-at.x, -at.z));
      seats.setMatrixAt(i, m.compose(at, turn, one));
      seats.setColorAt(i, colors[section[i]!] ?? colors[0]!);
    }
    seats.frustumCulled = false;
    bowl.add(seats);

    // The pitch and the stage the seats look at.
    const pitch = new THREE.Mesh(new THREE.CircleGeometry(1, 72).rotateX(-Math.PI / 2).scale(62, 1, 80), new THREE.MeshStandardMaterial({ color: "#06302e", roughness: 0.55 }));
    pitch.position.set(0, 0.6, 10);
    // The white shapes on the app’s own map: the stage, the runway and the small round stage at its end.
    const deck = new THREE.MeshStandardMaterial({ color: "#e9fffa", roughness: 0.42, emissive: "#bdf3e6", emissiveIntensity: 0.22 });
    const stage = new THREE.Mesh(new THREE.BoxGeometry(46, 2.4, 20), deck);
    stage.position.set(0, 1.8, -64);
    const runway = new THREE.Mesh(new THREE.BoxGeometry(5, 1.8, 48), deck);
    runway.position.set(0, 1.5, -32);
    const round = new THREE.Mesh(new THREE.CylinderGeometry(8, 8, 1.8, 48), deck);
    round.position.set(0, 1.5, -8);
    bowl.add(pitch, stage, runway, round);
    onReady();
  })().catch(() => {});

  bowl.scale.setScalar(SCALE);
  return {
    root,
    shadow: [2.6, 2.6],
    act({ t }) {
      time.value = t;
    },
    destroy() {
      gone = true;
    },
  };
}
