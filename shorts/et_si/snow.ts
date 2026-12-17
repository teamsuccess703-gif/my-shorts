// Et si · falling / blowing snow around the camera (round soft flakes, world-stable, they wrap inside a box centred on the camera).
//   const S = makeSnow(scene);  every frame: S.update(F, cam, { wind, fall, amount })
import * as THREE from "three";

const rnd = (i: number) => { const v = Math.sin(i * 12.9898 + 4.1) * 43758.5453; return v - Math.floor(v); };
/** a round soft dot (so flakes near the lens are discs, not squares) */
export const dot = () => { const c = document.createElement("canvas"); c.width = c.height = 64; const g = c.getContext("2d")!;
  const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(0.55, "rgba(255,255,255,0.85)"); gr.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = gr; g.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(c); };

export const makeSnow = (scene: THREE.Object3D, o: { n?: number; box?: number; size?: number } = {}) => {
  const N = o.n ?? 2400, box = o.box ?? 30, H = box * 0.7, sp = new Float32Array(N * 3), base = new Float32Array(N * 3);
  for (let i = 0; i < N; i++) { base[i * 3] = rnd(i) * box; base[i * 3 + 1] = rnd(i + 5000) * H; base[i * 3 + 2] = rnd(i + 9000) * box; }
  const geo = new THREE.BufferGeometry(); geo.setAttribute("position", new THREE.BufferAttribute(sp, 3));
  const mat = new THREE.PointsMaterial({ color: "#ffffff", size: o.size ?? 0.06, map: dot(), transparent: true, opacity: 0.9, depthWrite: false, alphaTest: 0.02 });
  const pts = new THREE.Points(geo, mat); pts.frustumCulled = false; pts.userData.noInk = true; scene.add(pts);
  const md = (v: number, m: number) => ((v % m) + m) % m;
  return { pts,
    /** wind (m/s sideways, +x), fall (m/s), amount 0..1 (fraction of the flakes drawn) */
    update: (F: number, cam: THREE.Camera, w: { wind?: number; fall?: number; amount?: number } = {}) => {
      const t = F / 30, wind = w.wind ?? 0.6, fall = w.fall ?? 0.9, n = Math.floor(N * Math.min(1, Math.max(0, w.amount ?? 1)));
      pts.visible = n > 0; geo.setDrawRange(0, n);
      const ox = cam.position.x - box / 2, oy = cam.position.y - H * 0.45, oz = cam.position.z - box / 2;
      for (let i = 0; i < n; i++) {
        const sway = 0.35 * Math.sin(t * 1.3 + i * 0.7);
        sp[i * 3] = ox + md(base[i * 3] + t * wind + sway - ox, box);
        sp[i * 3 + 1] = oy + md(base[i * 3 + 1] - t * fall * (0.7 + 0.6 * rnd(i + 77)) - oy, H);
        sp[i * 3 + 2] = oz + md(base[i * 3 + 2] + 0.2 * Math.cos(t * 0.9 + i) - oz, box);
      }
      geo.attributes.position.needsUpdate = true;
    } };
};
