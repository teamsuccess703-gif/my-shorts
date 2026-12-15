// Oil storm · what the storm adds to the pirate-ship set: rain around the camera, painted signs, the oil can and the flour sacks.
// Everything is a pure function of the frame (same frame in, same picture out), so batches render the same.
import * as THREE from "three";
import { mt, COL } from "./props";
import { OIL_CAN, SACK } from "./layout";

/** seeded hash in [0, 1) */
const hash = (i: number, s: number) => { const x = Math.sin(i * 127.1 + s * 311.7) * 43758.5453; return x - Math.floor(x); };

/** RAIN: thin slanted streaks in a box that follows the camera. update(t, cam) moves them; no state between frames */
export const makeRain = (n = 2600, box = [26, 16, 26] as [number, number, number]) => {
  const pos = new Float32Array(n * 6), geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  const mat = new THREE.LineBasicMaterial({ color: "#b9cdf2", transparent: true, opacity: 0.38, fog: true, depthWrite: false });
  const lines = new THREE.LineSegments(geo, mat); lines.frustumCulled = false; lines.renderOrder = 5;
  const wind = new THREE.Vector3(-2.6, -11, 1.2), len = 0.5;   // m/s: falls fast, pushed by the wind
  const dir = wind.clone().normalize();
  return { lines, mat,
    update: (t: number, cam: THREE.Camera) => {
      const c = cam.position;
      for (let i = 0; i < n; i++) {
        const fall = (hash(i, 3) * box[1] - t * -wind.y * (0.85 + 0.3 * hash(i, 4)));
        const y = ((fall % box[1]) + box[1]) % box[1];
        const drift = (box[1] - y) / -wind.y;   // time since this drop left the top of the box
        const x = c.x + (hash(i, 1) - 0.5) * box[0] + wind.x * drift, z = c.z + (hash(i, 2) - 0.5) * box[2] + wind.z * drift, yy = c.y - box[1] * 0.45 + y;
        pos.set([x, yy, z, x - dir.x * len, yy - dir.y * len, z - dir.z * len], i * 6);
      }
      geo.attributes.position.needsUpdate = true; geo.computeBoundingSphere();
    } };
};

/** a painted SIGN texture: bold letters on a coloured ground (signs are emissive so the night light does not wash them out) */
export const signTex = (text: string, o: { bg: string; fg: string; w?: number; h?: number; repeat?: number }) => {
  const W = o.w ?? 512, H = o.h ?? 160, c = document.createElement("canvas"); c.width = W; c.height = H; const g = c.getContext("2d")!;
  g.fillStyle = o.bg; g.fillRect(0, 0, W, H);
  g.fillStyle = o.fg; g.font = `900 ${Math.round(H * 0.62)}px "Arial Black", Arial, sans-serif`; g.textAlign = "center"; g.textBaseline = "middle";
  const r = o.repeat ?? 1; for (let i = 0; i < r; i++) g.fillText(text, (W / r) * (i + 0.5), H * 0.54);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
};
const signMat = (tex: THREE.Texture, glow = 0.45) => { const m = new THREE.MeshStandardMaterial({ map: tex, emissiveMap: tex, emissive: new THREE.Color("#ffffff"), emissiveIntensity: glow, roughness: 0.7 }); m.side = THREE.DoubleSide; return m; };

/** THE OIL CAN (hero object): a small red tin with a brass spout and handle, "HUILE" in white all around. Origin = centre of its base */
export const oilCan = () => {
  const { height: H, radius: R } = OIL_CAN, g = new THREE.Group();
  const label = signTex("HUILE", { bg: "#c8281e", fg: "#fff4dc", w: 1024, h: 256, repeat: 2 });
  const body = new THREE.Mesh(new THREE.CylinderGeometry(R, R * 1.04, H * 0.78, 28), [signMat(label, 0.35), mt("#a8201a", 0.5), mt("#a8201a", 0.5)]);
  body.position.y = H * 0.39; g.add(body);
  const shoulder = new THREE.Mesh(new THREE.CylinderGeometry(R * 0.45, R, H * 0.14, 28), mt("#b8241c", 0.5)); shoulder.position.y = H * 0.85; g.add(shoulder);
  const brass = mt(COL.brass, 0.8);
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(R * 0.2, R * 0.22, H * 0.08, 12), brass); neck.position.y = H * 0.95; g.add(neck);
  const spout = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.014, H * 0.7, 10), brass); spout.position.set(R * 0.9, H * 0.98, 0); spout.rotation.z = -0.95; g.add(spout);
  const handle = new THREE.Mesh(new THREE.TorusGeometry(R * 0.55, 0.008, 8, 20, Math.PI), brass); handle.position.set(-R * 0.15, H * 0.92, 0); g.add(handle);
  g.traverse((o) => { if ((o as THREE.Mesh).isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  return g;
};

/** A FLOUR SACK hanging from a rope: a soft lumpy bag with "FARINE" printed on it, a dark wet patch where the oil seeps.
 *  Origin = the knot at the top (it hangs towards −y). `swing(t)` sways it */
export const flourSack = (seed = 0) => {
  const { w, h, drop } = SACK, g = new THREE.Group();
  const geo = new THREE.SphereGeometry(0.5, 32, 24), p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) { let x = p.getX(i), y = p.getY(i), z = p.getZ(i);
    const sag = 1 + 0.18 * (0.5 - y) ;                         // fuller at the bottom
    const lump = 1 + 0.05 * Math.sin(x * 9 + seed) * Math.cos(z * 7 + seed * 2);
    x *= w * sag * lump; z *= w * 0.75 * sag * lump; y = y * h + (y > 0.35 ? (y - 0.35) * -0.25 : 0);
    p.setXYZ(i, x, y, z); }
  geo.computeVertexNormals();
  const tex = signTex("FARINE", { bg: "#e9dcbc", fg: "#7a4a22", w: 512, h: 512 / 2.2 });
  tex.wrapS = THREE.RepeatWrapping; tex.repeat.set(2, 1); tex.offset.set(0.25, 0);
  const bag = new THREE.Mesh(geo, signMat(tex, 0.28)); bag.position.y = -drop - h * 0.5; g.add(bag);
  // the oil stain at the bottom: a darker, shinier cap
  const stain = new THREE.Mesh(new THREE.SphereGeometry(0.5, 24, 12, 0, Math.PI * 2, Math.PI * 0.62, Math.PI * 0.38), mt("#a5874e", 0.7, { trans: 0.75 }));
  stain.scale.set(w * 1.02, h * 1.0, w * 0.77); stain.position.y = bag.position.y; g.add(stain);
  const rope = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, drop, 6), mt("#c9a46a")); rope.position.y = -drop / 2; g.add(rope);
  const neck = new THREE.Mesh(new THREE.TorusGeometry(0.05, 0.02, 6, 14), mt("#c9a46a")); neck.rotation.x = Math.PI / 2; neck.position.y = -drop - 0.02; g.add(neck);
  g.traverse((o) => { if ((o as THREE.Mesh).isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  return Object.assign(g, { swing: (t: number) => { g.rotation.z = 0.22 * Math.sin(t * 1.7 + seed); g.rotation.x = 0.1 * Math.sin(t * 1.1 + seed * 2); } });
};
