// Le petit tambour · THE SET: a wooden suspension bridge over a deep gorge, a summer day. Two grassy plateaus with pines, rock walls,
// a river at the bottom, far mountains. The deck (planks, hangers, handrails, main cables) is rebuilt every frame from the Wave of layout.ts,
// so the bridge can ripple like a skipping rope.   const B = mountBridge(scene, gl);  every frame: B.update(F, cam, wave)
import * as THREE from "three";
import { Builder } from "../../kit/builder";
import { paintedWood, flatPaint } from "../../kit/painted_wood";
import { inkOutline, INK } from "../../kit/ink";
import { palette, mountLight, paintedSky, fog } from "../../kit/light";
import { BRIDGE, deckY, groundAt, RIVER_Y, type Wave } from "./layout";

const rnd = (i: number) => { const v = Math.sin(i * 12.9898 + 4.1) * 43758.5453; return v - Math.floor(v); };

export const mountBridge = (scene: THREE.Scene, gl: THREE.WebGLRenderer) => {
  gl.toneMapping = THREE.NeutralToneMapping; gl.toneMappingExposure = 1.0;
  const PAL = palette("#fff8ec", "#5e6b7c", "#c62828");
  PAL.skyTop.set("#3f7fd0"); PAL.horizon.set("#cfe3f4"); PAL.shadow.set("#55688f");
  const L = mountLight(scene, gl, PAL, { sun: [-0.5, 0.7, 0.5], strength: 2.6, fill: 0.6, warm: "#fff0d2", soft: 1.6, skyCol: "#a9c9ff", groundCol: "#d9e6c4" });
  paintedSky(scene, PAL, L.sunDir, { halo: 0.6 }); fog(scene, PAL, 90, 900);
  const root = new THREE.Group(); scene.add(root);
  const { half: H, width: W, tower: TH } = BRIDGE;

  // ---------- ground: grass on the plateaus, rock in the gorge (vertex colours by height and slope) ----------
  const gGeo = new THREE.PlaneGeometry(260, 260, 320, 320); gGeo.rotateX(-Math.PI / 2);
  { const p = gGeo.attributes.position, col = new Float32Array(p.count * 3), grass = new THREE.Color("#7fb35a"), grass2 = new THREE.Color("#5f9a48"), rock = new THREE.Color("#8a7f74"), rock2 = new THREE.Color("#6d655e"), sand = new THREE.Color("#b9a98a"), c = new THREE.Color();
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), y = groundAt(x, z); p.setY(i, y);
      const slope = Math.abs(groundAt(x + 0.5, z) - groundAt(x - 0.5, z));
      if (y > -0.6 && slope < 0.5) c.copy(grass).lerp(grass2, 0.5 + 0.5 * Math.sin(x / 5 + z / 4));
      else if (y < RIVER_Y + 1.2) c.copy(sand);
      else c.copy(rock).lerp(rock2, 0.5 + 0.5 * Math.sin(y * 1.3 + z / 3));
      col[i * 3] = c.r; col[i * 3 + 1] = c.g; col[i * 3 + 2] = c.b; }
    gGeo.setAttribute("color", new THREE.BufferAttribute(col, 3)); gGeo.computeVertexNormals(); }
  const ground = new THREE.Mesh(gGeo, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.9, metalness: 0, flatShading: true })); ground.receiveShadow = true; ground.userData.noInk = true; root.add(ground);
  // the far meadow out to the mountains: a frame AROUND the detailed ground (a full plane covered the gorge)
  const mPlain = new THREE.MeshStandardMaterial({ color: "#86b86a", roughness: 0.95 });
  [[0, 765, 2400, 1270], [0, -765, 2400, 1270], [765, 0, 1270, 260], [-765, 0, 1270, 260]].forEach(([x, z, w, d]) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), mPlain); m.rotation.x = -Math.PI / 2; m.position.set(x, -0.3, z); m.receiveShadow = true; m.userData.noInk = true; root.add(m); });
  // the river: a long strip along z at the bottom of the gorge, with white foam lines
  const river = new THREE.Mesh(new THREE.PlaneGeometry(16, 252), new THREE.MeshStandardMaterial({ color: "#3f86b8", roughness: 0.15, metalness: 0.1 }));
  river.rotation.x = -Math.PI / 2; river.position.y = RIVER_Y; river.userData.noInk = true; root.add(river);
  const foam = flatPaint("#e9f5fb", 0.6);
  for (let i = 0; i < 40; i++) { const f = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.02, 2 + rnd(i) * 4), foam); f.position.set(-6 + rnd(i + 9) * 12, RIVER_Y + 0.03, -120 + i * 6 + rnd(i + 3) * 3); f.userData.noInk = true; root.add(f); }

  // ---------- static pieces: towers, anchors, pines, mountains ----------
  const A = new Builder();
  const mPost = paintedWood({ base: "#7a5233", width: 0.24, metres: 2.0, seed: 7 }), mStone = flatPaint("#9b958c", 0.9), mPine = flatPaint("#2f5d3a", 0.9), mPine2 = flatPaint("#3d7347", 0.9), mTrunk = flatPaint("#5a3b28", 0.9);
  [-1, 1].forEach((sx) => { const x = sx * H;
    A.box(1.6, 1.2, W + 2.4, mStone, x, -0.4, 0, 0.06);                                                    // stone footing on the cliff edge
    [-1, 1].forEach((sz) => A.box(0.4, TH, 0.4, mPost, x, TH / 2, sz * (W / 2 + 0.35), 0.03));            // the two posts
    A.box(0.36, 0.36, W + 1.2, mPost, x, TH - 0.2, 0, 0.03); A.box(0.3, 0.3, W + 1.0, mPost, x, TH * 0.6, 0, 0.03);   // cross beams
    [-1, 1].forEach((sz) => A.box(0.7, 0.7, 0.7, mStone, x + sx * 7, groundAt(x + sx * 7, sz * (W / 2 + 0.35)) + 0.2, sz * (W / 2 + 0.35), 0.05)); });   // cable anchors
  const pine = (x: number, z: number, s: number) => { const y0 = groundAt(x, z); if (y0 < -0.8) return;
    A.cyl(0.18 * s, 1.2 * s, mTrunk, x, y0 + 0.6 * s, z, [0, 0, 0], 8);
    [[2.0, 2.6, 1.0], [1.6, 2.2, 2.4], [1.1, 1.9, 3.6]].forEach(([r, h, y], k) => A.cyl(r * s, h * s, k % 2 ? mPine2 : mPine, x, y0 + (y + h / 2) * s, z, [0, rnd(x + z + k) * 2, 0], 9, 0)); };
  for (let i = 0; i < 90; i++) { const sx = i % 2 ? 1 : -1, x = sx * (H + 5 + rnd(i) * 60), z = -70 + rnd(i + 50) * 140; if (Math.abs(z) < 16 && Math.abs(x) < H + 16) continue;   // a clearing around both ends of the bridge pine(x, z, 0.8 + rnd(i + 99) * 0.7); }
  root.add(A.done());
  const M = new Builder(), mRock = flatPaint("#7d93bd", 0.95), mRock2 = flatPaint("#6b80a8", 0.95), mSnow = flatPaint("#f4f8fc", 0.8);
  for (let k = 0; k < 20; k++) { const a = (k / 20) * Math.PI * 2 + rnd(k) * 0.2, d = 480 + rnd(k + 40) * 180, r = 70 + rnd(k + 80) * 60, h = 80 + rnd(k + 120) * 100, ry = rnd(k) * 3;
    M.cyl(r, h, k % 2 ? mRock : mRock2, Math.cos(a) * d, h / 2 - 4, Math.sin(a) * d, [0, ry, 0], 7, 0); M.cyl(r * 0.3, h * 0.3, mSnow, Math.cos(a) * d, h - 4 - h * 0.15 + 0.4, Math.sin(a) * d, [0, ry, 0], 7, 0); }
  root.add(M.done(false));
  inkOutline(root, { width: 0.012, min: 1.4, max: 4.5 });

  // ---------- the moving bridge (rebuilt from the wave every frame) ----------
  const NP = Math.round((2 * H) / 0.3), mPlank = paintedWood({ base: "#a8794c", width: 0.22, metres: 1.6, seed: 41 }), mRope = flatPaint("#6b4a2e", 0.8), mCable = flatPaint("#3b3328", 0.6);
  const planks = new THREE.InstancedMesh(new THREE.BoxGeometry(0.27, 0.07, W), mPlank, NP); planks.castShadow = true; planks.receiveShadow = true; root.add(planks);
  const NH = Math.round((2 * H) / 1.5) + 1;
  const hangers = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.025, 0.025, 1, 6), mCable, NH * 2); hangers.castShadow = true; root.add(hangers);
  const beams = new THREE.InstancedMesh(new THREE.BoxGeometry(0.18, 0.18, W + 0.4), mPost, NH); beams.castShadow = true; root.add(beams);
  let dyn: THREE.Object3D[] = [];
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), v = new THREE.Vector3(), s1 = new THREE.Vector3(1, 1, 1);
  /** the main cable's height at x: from the tower tops down to ~1.3 m above the deck in the middle */
  const cableY = (x: number, w: Wave, z: number) => { const u = x / H; return deckY(x, w, z) + 1.3 + (TH - 1.3 - 0.1) * u * u; };
  const tube = (pts: THREE.Vector3[], r: number, m: THREE.Material) => { const o = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), pts.length * 3, r, 6), m); o.castShadow = true; root.add(o); dyn.push(o); };
  const build = (w: Wave) => {
    dyn.forEach((o) => { root.remove(o); (o as THREE.Mesh).geometry.dispose(); }); dyn = [];
    for (let i = 0; i < NP; i++) { const x = -H + (i + 0.5) * ((2 * H) / NP), y = deckY(x, w), dy = (deckY(x + 0.2, w) - deckY(x - 0.2, w)) / 0.4;
      e.set(w.roll ? -(w.roll) * Math.sin((Math.PI * (x / H + 1)) / 2) : 0, 0, Math.atan(dy)); q.setFromEuler(e); m4.compose(v.set(x, y, 0), q, s1); planks.setMatrixAt(i, m4); }
    planks.instanceMatrix.needsUpdate = true;
    [-1, 1].forEach((sz, k) => { const z = sz * (W / 2 + 0.05);
      for (let j = 0; j < NH; j++) { const x = -H + j * ((2 * H) / (NH - 1)), y0 = deckY(x, w, z), y1 = cableY(x, w, z), h = Math.max(0.05, y1 - y0);
        m4.compose(v.set(x, y0 + h / 2, z), q.identity(), new THREE.Vector3(1, h, 1)); hangers.setMatrixAt(k * NH + j, m4);
        if (k === 0) { m4.compose(v.set(x, deckY(x, w) - 0.1, 0), q.identity(), s1); beams.setMatrixAt(j, m4); } }
      const cab: THREE.Vector3[] = [new THREE.Vector3(-H - 7, groundAt(-H - 7, z) + 0.4, z)], rail: THREE.Vector3[] = [];
      for (let j = 0; j <= 24; j++) { const x = -H + (j / 24) * 2 * H; cab.push(new THREE.Vector3(x, cableY(x, w, z), z)); rail.push(new THREE.Vector3(x, deckY(x, w, z) + 1.0, z)); }
      cab.push(new THREE.Vector3(H + 7, groundAt(H + 7, z) + 0.4, z));
      tube(cab, 0.06, mCable); tube(rail, 0.045, mRope); });
    hangers.instanceMatrix.needsUpdate = true; beams.instanceMatrix.needsUpdate = true;
  };
  let last = "";
  return { root, L, PAL,
    /** every frame: the bridge follows the wave; shadow box fitted to the frame */
    update: (_F: number, cam: THREE.PerspectiveCamera, w: Wave) => { const key = JSON.stringify(w); if (key !== last) { build(w); last = key; } L.fit(cam, 60, 12); INK.color.set("#2a2230"); } };
};
