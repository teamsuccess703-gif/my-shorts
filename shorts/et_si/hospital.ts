// Et si · SET D: a hospital room, cut-away like the house (open at the front, +z). x −3.5…3.5, z 0…5, floor y = 0, 2.8 m high.
// White bed (head against the back wall), curtain on its rail, window on the snow, the visitor's chair, the bedside table with the hot chocolate,
// a drip stand, a heart monitor.   const D = mountHospital(scene, gl);  every frame: D.update(F, cam)
import * as THREE from "three";
import { Builder } from "../../kit/builder";
import { flatPaint } from "../../kit/painted_wood";
import { inkOutline, INK } from "../../kit/ink";
import { palette, mountLight, worldMat } from "../../kit/light";
import { outside } from "./house";

export const HOSP = { x0: -3.5, x1: 3.5, D: 5, H: 2.8 };
export const HSPOTS = { bed: { x: 0.6, z: 1.15, topY: 0.72, len: 2.1 }, chair: { x: -1.6, z: 2.3, ry: 0.5, seatY: 0.46 }, table: { x: 1.95, z: 0.5, topY: 0.78 }, window: { x: -1.6, y: 1.55 } };

const tileMat = () => { const c = document.createElement("canvas"); c.width = c.height = 256; const g = c.getContext("2d")!;
  g.fillStyle = "#c9d6de"; g.fillRect(0, 0, 256, 256); g.strokeStyle = "#a9b8c4"; g.lineWidth = 3;
  for (let i = 0; i <= 4; i++) { g.beginPath(); g.moveTo(i * 64, 0); g.lineTo(i * 64, 256); g.moveTo(0, i * 64); g.lineTo(256, i * 64); g.stroke(); }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(3.5, 2.5); t.colorSpace = THREE.SRGBColorSpace; return new THREE.MeshStandardMaterial({ map: t, roughness: 0.4 }); };

export const mountHospital = (scene: THREE.Scene, gl: THREE.WebGLRenderer) => {
  gl.toneMapping = THREE.NeutralToneMapping; gl.toneMappingExposure = 1.0;
  const PAL = palette("#f6f8f9", "#5f6f78", "#c62828");
  const L = mountLight(scene, gl, PAL, { sun: [0.3, 0.85, 0.55], strength: 2.0, fill: 0.85, warm: "#f4f8ff", soft: 2.4, skyCol: "#e8f0ff", groundCol: "#eef2f4" });
  scene.background = new THREE.Color("#25303a");
  const root = new THREE.Group(); scene.add(root);
  const A = new Builder(), { x0, x1, D, H } = HOSP, T = 0.15;
  const mWall = flatPaint("#cfe6dd", 0.85), mCut = flatPaint("#2f3a40", 0.9), mWhite = flatPaint("#f4f6f8", 0.4), mSheet = flatPaint("#fbfcfd", 0.8), mBlanket = flatPaint("#8fb8da", 0.85);
  const mMetal = flatPaint("#b9c1c9", 0.35), mDark = flatPaint("#2a2f36", 0.4), mOrange = flatPaint("#e8873a", 0.6), mWood = flatPaint("#c9a27a", 0.6), mFrame = flatPaint("#f2f4f6", 0.5);
  const mCurtain = flatPaint("#9fd0c4", 0.9), mMug = flatPaint("#c62828", 0.5), mChoc = flatPaint("#5b3420", 0.4), mLight = worldMat("#ffffff", { emissive: "#f4f8ff", e: 0.9 });

  // shell
  A.box(x1 - x0 + 0.3, 0.3, D + 0.2, mCut, 0, -0.15, D / 2 - 0.05, 0);
  A.put(new THREE.BoxGeometry(x1 - x0, 0.02, D), tileMat(), [0, 0.01, D / 2]);
  { const wx = HSPOTS.window.x, ww = 1.6, wh = 1.3, sill = 0.9;                   // back wall with one window
    A.box(wx - ww / 2 - x0, H, T, mWall, (x0 + wx - ww / 2) / 2, H / 2, -T / 2, 0); A.box(x1 - (wx + ww / 2), H, T, mWall, (wx + ww / 2 + x1) / 2, H / 2, -T / 2, 0);
    A.box(ww, sill, T, mWall, wx, sill / 2, -T / 2, 0); A.box(ww, H - sill - wh, T, mWall, wx, (H + sill + wh) / 2, -T / 2, 0);
    A.box(ww + 0.12, 0.08, 0.1, mFrame, wx, sill, 0.02, 0.01); A.box(ww + 0.12, 0.08, 0.1, mFrame, wx, sill + wh, 0.02, 0.01);
    A.box(0.08, wh, 0.1, mFrame, wx - ww / 2, sill + wh / 2, 0.02, 0.01); A.box(0.08, wh, 0.1, mFrame, wx + ww / 2, sill + wh / 2, 0.02, 0.01); A.box(0.05, wh, 0.05, mFrame, wx, sill + wh / 2, -0.03, 0);
    A.box(ww + 0.3, 0.06, 0.22, mFrame, wx, sill - 0.04, 0.08, 0.01); }
  [x0, x1].forEach((x, k) => { A.box(T, H, D + T, mWall, x + (k ? T / 2 : -T / 2), H / 2, D / 2 - T / 2, 0); A.box(T + 0.02, H, 0.06, mCut, x + (k ? T / 2 : -T / 2), H / 2, D + 0.03, 0); });
  A.box(0.06, 2.1, 1.0, flatPaint("#d9c7a8", 0.6), x0 + 0.03, 1.05, 3.6, 0.01); A.box(0.06, 0.25, 0.05, mMetal, x0 + 0.08, 1.05, 3.2, 0.01);   // the door on the left wall
  A.box(x1 - x0, 0.1, 0.03, mWhite, 0, 0.05, 0.015, 0);
  // the bed: white metal frame on wheels, mattress, sheet, blue blanket folded down, pillow, side rails, head board against the wall
  { const b = HSPOTS.bed, zc = b.z, L2 = b.len;
    A.box(1.0, 0.12, L2, mMetal, b.x, 0.45, zc + 0.2, 0.02);
    [[-0.42, -0.75], [0.42, -0.75], [-0.42, 1.15], [0.42, 1.15]].forEach(([dx, dz]) => { A.cyl(0.03, 0.4, mMetal, b.x + dx, 0.25, zc + dz, [0, 0, 0], 8); A.cyl(0.06, 0.05, mDark, b.x + dx, 0.06, zc + dz, [0, 0, Math.PI / 2], 10); });
    A.box(1.05, 1.0, 0.06, mWhite, b.x, 0.85, zc - 0.85, 0.03); A.box(1.05, 0.55, 0.06, mWhite, b.x, 0.65, zc + 1.27, 0.03);
    A.box(0.95, 0.18, L2 - 0.1, mSheet, b.x, 0.6, zc + 0.2, 0.06);
    A.box(0.98, 0.07, 1.25, mBlanket, b.x, 0.71, zc + 0.6, 0.03); A.box(0.98, 0.1, 0.18, mSheet, b.x, 0.73, zc - 0.05, 0.04);
    A.box(0.6, 0.14, 0.38, mSheet, b.x, 0.75, zc - 0.6, 0.07, [0.2, 0, 0]);
    [-1, 1].forEach((k) => { A.box(0.04, 0.04, 0.9, mMetal, b.x + k * 0.52, 0.88, zc + 0.1, 0.01); [-0.3, 0.5].forEach((dz) => A.box(0.03, 0.26, 0.03, mMetal, b.x + k * 0.52, 0.75, zc + dz, 0)); }); }
  // bedside table, the mug of hot chocolate
  { const t = HSPOTS.table; A.box(0.55, 0.75, 0.5, mWood, t.x, 0.375, t.z, 0.03); A.box(0.4, 0.02, 0.01, mDark, t.x, 0.55, t.z + 0.26, 0);
    A.cyl(0.055, 0.11, mMug, t.x - 0.08, t.topY + 0.055, t.z + 0.05, [0, 0, 0], 14); A.cyl(0.048, 0.01, mChoc, t.x - 0.08, t.topY + 0.105, t.z + 0.05, [0, 0, 0], 14);
    A.put(new THREE.TorusGeometry(0.035, 0.01, 6, 12, Math.PI), mMug, [t.x - 0.02, t.topY + 0.06, t.z + 0.05], [0, 0, -Math.PI / 2]); }
  // the visitor's chair (orange plastic), turned to the bed
  { const c = HSPOTS.chair; A.at([c.x, 0, c.z], [0, c.ry, 0], 1, () => {
      A.box(0.48, 0.05, 0.45, mOrange, 0, c.seatY, 0, 0.03); A.box(0.48, 0.45, 0.05, mOrange, 0, c.seatY + 0.26, -0.21, 0.03, [-0.12, 0, 0]);
      [[-0.2, -0.18], [0.2, -0.18], [-0.2, 0.18], [0.2, 0.18]].forEach(([dx, dz]) => A.cyl(0.02, c.seatY, mMetal, dx, c.seatY / 2, dz, [0, 0, 0], 6)); }); }
  // drip stand, heart monitor on its wall arm, a clock
  { const x = -0.35, z = 0.55; A.cyl(0.2, 0.03, mMetal, x, 0.05, z, [0, 0, 0], 5); A.cyl(0.015, 1.9, mMetal, x, 1.0, z, [0, 0, 0], 6); A.box(0.4, 0.02, 0.02, mMetal, x, 1.92, z, 0);
    A.box(0.16, 0.24, 0.05, flatPaint("#e9f3fa", 0.2), x + 0.15, 1.72, z, 0.03); A.cyl(0.006, 0.9, flatPaint("#d6e6f0", 0.3), x + 0.2, 1.2, z + 0.15, [0.4, 0, -0.1], 5); }
  A.box(0.08, 0.08, 0.4, mMetal, 1.95, 1.75, 0.2, 0.01);
  A.cyl(0.17, 0.04, mWhite, -2.9, 2.15, 0.02, [Math.PI / 2, 0, 0], 20); A.cyl(0.15, 0.045, flatPaint("#fdfdfd", 0.3), -2.9, 2.15, 0.03, [Math.PI / 2, 0, 0], 20);
  // the curtain rail around the bed and the curtain, half drawn, on the right side
  A.box(0.03, 0.03, 2.6, mMetal, 1.45, 2.5, 1.3, 0); A.box(1.9, 0.03, 0.03, mMetal, 0.5, 2.5, 2.6, 0);
  const set = A.done(); set.traverse((o) => { if ((o as THREE.Mesh).isMesh) o.receiveShadow = true; }); root.add(set);
  { const g = new THREE.PlaneGeometry(1.3, 2.3, 40, 1), p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, 0.06 * Math.sin(p.getX(i) * 22));
    g.computeVertexNormals(); const cur = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color: "#9fd0c4", roughness: 0.9, side: THREE.DoubleSide })); void mCurtain;
    cur.rotation.y = Math.PI / 2; cur.position.set(1.45, 1.33, 0.75); cur.castShadow = true; root.add(cur); }
  // ceiling (no cast shadow) with its light panel, the view outside
  const ceil = new THREE.Mesh(new THREE.BoxGeometry(x1 - x0 + 0.3, 0.2, D + 0.2), flatPaint("#f3f5f6", 0.9)); ceil.position.set(0, H + 0.1, D / 2 - 0.05); ceil.castShadow = false; root.add(ceil);
  const panel = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.03, 0.6), mLight); panel.position.set(0.3, H - 0.01, 2.2); panel.castShadow = false; root.add(panel);
  const cut = new THREE.Mesh(new THREE.BoxGeometry(x1 - x0 + 0.3, 0.22, 0.06), mCut); cut.position.set(0, H + 0.1, D + 0.06); root.add(cut);
  const view = new THREE.Mesh(new THREE.PlaneGeometry(9, 4.5), outside()); view.position.set(-1, 1.4, -1.0); view.scale.y = 0.67; view.userData.noInk = true; root.add(view);
  // the monitor screen: a green heart line that runs (canvas, unlit)
  const mc = document.createElement("canvas"); mc.width = 256; mc.height = 160; const mt = new THREE.CanvasTexture(mc); mt.colorSpace = THREE.SRGBColorSpace;
  const mon = new THREE.Group(); mon.position.set(1.95, 1.75, 0.45); root.add(mon);
  const body = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.36, 0.12), mDark); mon.add(body);
  const scr = new THREE.Mesh(new THREE.PlaneGeometry(0.44, 0.3), new THREE.MeshBasicMaterial({ map: mt })); scr.position.z = 0.061; scr.userData.noInk = true; mon.add(scr);
  const drawMonitor = (F: number, bpm: number) => { const g = mc.getContext("2d")!; g.fillStyle = "#0b1a14"; g.fillRect(0, 0, 256, 160);
    g.strokeStyle = "#3dff8a"; g.lineWidth = 4; g.beginPath(); const per = (60 / bpm) * 30, off = (F * 3) % 256;
    for (let x = 0; x <= 256; x += 2) { const ph = (((x + off) / 3) % per) / per; const y = ph > 0.42 && ph < 0.46 ? 30 : ph >= 0.46 && ph < 0.5 ? 120 : ph >= 0.5 && ph < 0.53 ? 70 : 80; x ? g.lineTo(x, y) : g.moveTo(x, y); }
    g.stroke(); g.fillStyle = "#3dff8a"; g.font = "900 34px Arial"; g.fillText(`${bpm}`, 190, 40); mt.needsUpdate = true; };
  inkOutline(root, { width: 0.012, min: 1.4, max: 4.5 });
  return { root, L, PAL,
    update: (F: number, cam: THREE.PerspectiveCamera, bpm = 72) => { L.fit(cam, 14, 5); INK.color.set("#26323a"); drawMonitor(F, bpm); } };
};
