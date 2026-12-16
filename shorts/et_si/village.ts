// Et si · SET A: the mountain village on the shore of a frozen lake. Snow ground, a street of wooden chalets (the family house with its garden
// and snowman), the bus stop, the school, pines, lamp posts, mountains, the frozen lake with its pontoon, the swimming hole and the buoy,
// "GLACE DANGEREUSE" signs. Everything is built by code (painted wood, flat paint, canvas signs): no texture to download.
//   const V = mountVillage(scene, gl);  every frame: V.update(F, cam)
import * as THREE from "three";
import { Builder } from "../../kit/builder";
import { paintedWood, flatPaint } from "../../kit/painted_wood";
import { inkOutline, INK } from "../../kit/ink";
import { palette, mountLight, paintedSky, fog, worldMat } from "../../kit/light";
import { groundAt, shoreAt, ICE_Y, HOUSE, GARDEN, BUS_STOP, SCHOOL, PONTOON, SWIM_HOLE, BUOY } from "./layout";

type T3 = [number, number, number];
const rnd = (i: number) => { const v = Math.sin(i * 12.9898 + 4.1) * 43758.5453; return v - Math.floor(v); };

/** canvas sign: text on a painted board */
const signMat = (text: string, bg: string, fg: string, w = 512, h = 160, size = 64) => {
  const c = document.createElement("canvas"); c.width = w; c.height = h; const g = c.getContext("2d")!;
  g.fillStyle = bg; g.fillRect(0, 0, w, h); g.strokeStyle = fg; g.lineWidth = 10; g.strokeRect(8, 8, w - 16, h - 16);
  g.fillStyle = fg; g.font = `900 ${size}px Arial Black, Arial`; g.textAlign = "center"; g.textBaseline = "middle";
  const lines = text.split("\n"); lines.forEach((l, i) => g.fillText(l, w / 2, h / 2 + (i - (lines.length - 1) / 2) * size * 1.05));
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  return new THREE.MeshStandardMaterial({ map: t, roughness: 0.6 });
};

/** ice: pale blue with long white cracks and darker clear patches (canvas, repeated) */
const iceTex = () => {
  // one tile ≈ 100 m (no visible repetition near the village): wide soft patches of snow dust and clear blue ice, a few long cracks
  const S = 2048, c = document.createElement("canvas"); c.width = c.height = S; const g = c.getContext("2d")!;
  g.fillStyle = "#cfe9f8"; g.fillRect(0, 0, S, S);
  // TILEABLE: every patch and crack is also drawn shifted by ±S, so what leaves one edge comes back on the other
  // (cut patches made a straight light/dark seam across the lake where the texture repeats)
  const OFF = [-S, 0, S];
  for (let i = 0; i < 60; i++) { const x0 = rnd(i) * S, y0 = rnd(i + 50) * S, r = 120 + rnd(i + 9) * 380;
    for (const ox of OFF) for (const oy of OFF) { const x = x0 + ox, y = y0 + oy;
      const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, i % 3 ? "rgba(255,255,255,0.5)" : "rgba(160,210,238,0.3)"); gr.addColorStop(1, "rgba(0,0,0,0)");
      g.fillStyle = gr; g.fillRect(x - r, y - r, 2 * r, 2 * r); } }
  g.strokeStyle = "rgba(255,255,255,0.9)"; g.lineCap = "round"; g.lineJoin = "round";
  for (let i = 0; i < 14; i++) { const pts: [number, number][] = []; let x = rnd(i + 100) * S, y = rnd(i + 200) * S; pts.push([x, y]);
    for (let k = 0; k < 9; k++) { x += (rnd(i * 7 + k) - 0.5) * 220; y += (rnd(i * 7 + k + 99) - 0.5) * 220; pts.push([x, y]); }
    g.lineWidth = 2 + rnd(i + 300) * 3;
    for (const ox of OFF) for (const oy of OFF) { g.beginPath(); pts.forEach(([px, py], k) => (k ? g.lineTo(px + ox, py + oy) : g.moveTo(px + ox, py + oy))); g.stroke(); } }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
};

export const mountVillage = (scene: THREE.Scene, gl: THREE.WebGLRenderer) => {
  gl.toneMapping = THREE.NeutralToneMapping; gl.toneMappingExposure = 1.0;
  // winter light: white, blue-grey shadow, ONE accent (the red of the scarf)
  const PAL = palette("#f3f6fa", "#56657a", "#c62828");
  PAL.skyTop.set("#4a7fc6"); PAL.horizon.set("#d7e4f2"); PAL.shadow.set("#5a7fc0");
  const L = mountLight(scene, gl, PAL, { sun: [-0.55, 0.42, -0.62], strength: 2.6, fill: 0.55, warm: "#ffe2bd", soft: 1.6, skyCol: "#a9c6ff", groundCol: "#f2f5fb" });
  paintedSky(scene, PAL, L.sunDir, { halo: 0.7 }); fog(scene, PAL, 80, 900);
  const root = new THREE.Group(); scene.add(root);

  // ---------- snow ground ----------
  const gGeo = new THREE.PlaneGeometry(520, 520, 260, 260); gGeo.rotateX(-Math.PI / 2);
  { const p = gGeo.attributes.position, col = new Float32Array(p.count * 3), a = new THREE.Color("#f4f7fc"), b = new THREE.Color("#c9d7ec"), c = new THREE.Color();
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), y = groundAt(x, z); p.setY(i, y);
      const hollow = Math.max(0, Math.min(1, -0.6 * (0.18 * Math.sin(x / 9) * Math.sin(z / 7)) + 0.25 + 0.15 * Math.sin(x / 2.1 + z / 1.7)));
      c.copy(a).lerp(b, hollow * 0.6); col[i * 3] = c.r; col[i * 3 + 1] = c.g; col[i * 3 + 2] = c.b; }
    gGeo.setAttribute("color", new THREE.BufferAttribute(col, 3)); gGeo.computeVertexNormals(); }
  const ground = new THREE.Mesh(gGeo, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.82, metalness: 0 })); ground.receiveShadow = true; ground.userData.noInk = true; root.add(ground);
  // the far snow plain out to the mountains (the detailed ground stops at ±260 m)
  const plain = new THREE.Mesh(new THREE.PlaneGeometry(2400, 2400), new THREE.MeshStandardMaterial({ color: "#e6eef8", roughness: 0.9 }));
  plain.rotation.x = -Math.PI / 2; plain.position.y = ICE_Y - 0.06; plain.receiveShadow = true; plain.userData.noInk = true; root.add(plain);
  // the street: packed snow, a little greyer, with two wheel tracks
  const street = new THREE.Mesh(new THREE.PlaneGeometry(200, 6.5), worldMat("#dfe6f0")); street.rotation.x = -Math.PI / 2; street.position.set(0, 0.012, 0); street.receiveShadow = true; street.userData.noInk = true; root.add(street);
  [-1.1, 1.1].forEach((dz) => { const t = new THREE.Mesh(new THREE.PlaneGeometry(200, 0.5), worldMat("#c8d2e0")); t.rotation.x = -Math.PI / 2; t.position.set(0, 0.016, dz); t.receiveShadow = true; t.userData.noInk = true; root.add(t); });

  // ---------- the frozen lake: ice with a swimming hole (open water) at the end of the pontoon ----------
  // the ice is a FINE GRID (2 m cells): a big cut-out shape made of a few huge triangles showed a straight light/dark band across the lake.
  // The open water is laid ON the ice (a dark patch, polygon offset); a swimmer's body under the ice level is hidden by the ice, as if submerged.
  const iceGeo = new THREE.PlaneGeometry(520, 260, 260, 130); iceGeo.rotateX(-Math.PI / 2); iceGeo.translate(0, 0, 130);
  { const uv = iceGeo.attributes.uv, p = iceGeo.attributes.position; for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / 100, p.getZ(i) / 100); }
  const ice = new THREE.Mesh(iceGeo, new THREE.MeshStandardMaterial({ map: iceTex(), color: "#ffffff", roughness: 0.4, metalness: 0.0, emissive: "#9fcdea", emissiveIntensity: 0.22 }));   // a little glow of its own: ice is lit through, never grey
  ice.position.y = ICE_Y; ice.receiveShadow = true;
  ice.userData.noInk = true; root.add(ice);
  const water = new THREE.Mesh(new THREE.PlaneGeometry(SWIM_HOLE.x1 - SWIM_HOLE.x0, SWIM_HOLE.z1 - SWIM_HOLE.z0), new THREE.MeshStandardMaterial({ color: "#1f4f7c", roughness: 0.08, metalness: 0.2, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 }));
  water.rotation.x = -Math.PI / 2; water.position.set((SWIM_HOLE.x0 + SWIM_HOLE.x1) / 2, ICE_Y + 0.01, (SWIM_HOLE.z0 + SWIM_HOLE.z1) / 2); water.userData.noInk = true; root.add(water);
  // the ice edge around the hole (a white rim, thickness you can see)
  const A = new Builder();
  const mSnow = flatPaint("#f6f9fd", 0.85), mIceEdge = flatPaint("#e9f4fb", 0.3);
  { const { x0, x1, z0, z1 } = SWIM_HOLE, t = 0.18;
    A.box(x1 - x0 + t, t, t, mIceEdge, (x0 + x1) / 2, ICE_Y + 0.03, z0, 0); A.box(x1 - x0 + t, t, t, mIceEdge, (x0 + x1) / 2, ICE_Y + 0.03, z1, 0);
    A.box(t, t, z1 - z0, mIceEdge, x0, ICE_Y + 0.03, (z0 + z1) / 2, 0); A.box(t, t, z1 - z0, mIceEdge, x1, ICE_Y + 0.03, (z0 + z1) / 2, 0); }

  // ---------- materials ----------
  const walls = ["#a8673a", "#8f5530", "#b97b45", "#7c4a2c", "#c08a52"].map((b, i) => paintedWood({ base: b, width: 0.2, metres: 2.4, vertical: false, seed: 11 + i }));
  const mRoof = flatPaint("#5b3a2a", 0.8), mWin = worldMat("#ffd27a", { emissive: "#ffb347", e: 0.9 }), mFrame = flatPaint("#3a2418", 0.7), mDoor = flatPaint("#6b2f22", 0.6);
  const mStone = flatPaint("#8a8f99", 0.9), mPine = flatPaint("#2e5a48", 0.9), mPine2 = flatPaint("#3c6e58", 0.9), mTrunk = flatPaint("#5a3b28", 0.9);
  const mMetal = flatPaint("#3b4150", 0.5), mLamp = worldMat("#fff1c4", { emissive: "#ffd27a", e: 1.2 }), mRed = flatPaint("#c62828", 0.5), mWhite = flatPaint("#fafafa", 0.5);
  const mSchool = paintedWood({ base: "#b8453a", width: 0.22, metres: 2.4, seed: 31 }), mPlank = paintedWood({ base: "#9a6a42", width: 0.22, metres: 1.6, seed: 41 });
  const mCarrot = flatPaint("#f08a24", 0.6), mCoal = flatPaint("#1b1b22", 0.6), mGlass = flatPaint("#9cc3df", 0.2);

  // ---------- a chalet (local frame: front faces +z, floor at y = 0) ----------
  const triPrism = (w: number, h: number, d: number) => { const s = new THREE.Shape(); s.moveTo(-w / 2, 0); s.lineTo(w / 2, 0); s.lineTo(0, h); s.closePath();
    const g = new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: false }); g.translate(0, 0, -d / 2); return g; };
  const chalet = (x: number, z: number, w: number, d: number, h: number, ry: number, wall: THREE.Material, seed: number, door = true) => {
    const y0 = groundAt(x, z), pitch = 0.6, ov = 0.45, rh = (w / 2) * Math.tan(pitch);
    A.at([x, y0, z], [0, ry, 0], 1, () => {
      A.box(w + 0.3, 0.5, d + 0.3, mStone, 0, 0.05, 0, 0.04);                 // stone base
      A.box(w, h, d, wall, 0, h / 2 + 0.3, 0, 0.03);
      A.put(triPrism(w, rh, d), wall, [0, h + 0.3, 0]);                          // gables
      const sl = (w / 2 + ov) / Math.cos(pitch);
      [-1, 1].forEach((s) => {
        A.box(sl, 0.16, d + 2 * ov, mRoof, s * (w / 4 + ov / 2), h + 0.3 + rh / 2 - ov / 2 * Math.tan(pitch) + 0.05, 0, 0.03, [0, 0, -s * pitch]);
        A.box(sl * 0.98, 0.22, d + 2 * ov + 0.1, mSnow, s * (w / 4 + ov / 2), h + 0.3 + rh / 2 - ov / 2 * Math.tan(pitch) + 0.25, 0, 0.1, [0, 0, -s * pitch]);
      });
      A.box(0.7, 1.6, 0.7, mStone, w * 0.25, h + 0.3 + rh * 0.7, -d * 0.15, 0.03); A.box(0.85, 0.2, 0.85, mSnow, w * 0.25, h + 0.3 + rh * 0.7 + 0.85, -d * 0.15, 0.08);   // chimney
      // windows: warm light, dark frame, a little snow on the sill
      const nw = Math.max(1, Math.floor(w / 2.4));
      for (let i = 0; i < nw; i++) { const wx = (i - (nw - 1) / 2) * (w / nw) + (door && nw > 1 && i === Math.floor(nw / 2) ? 0.9 : 0);
        if (door && Math.abs(wx) < 0.9) continue;
        A.box(1.0, 1.0, 0.08, mFrame, wx, h * 0.55 + 0.3, d / 2 + 0.03, 0.01); A.box(0.82, 0.82, 0.1, mWin, wx, h * 0.55 + 0.3, d / 2 + 0.04, 0);
        A.box(0.06, 0.82, 0.12, mFrame, wx, h * 0.55 + 0.3, d / 2 + 0.06, 0); A.box(1.15, 0.1, 0.25, mSnow, wx, h * 0.55 - 0.22, d / 2 + 0.1, 0.03); }
      if (door) { A.box(1.1, 2.1, 0.1, mDoor, 0, 1.35, d / 2 + 0.04, 0.02); A.ball(0.06, flatPaint("#d4a640", 0.3), 0.38, 1.35, d / 2 + 0.12); }
      // gable window
      A.box(0.7, 0.7, 0.08, mFrame, 0, h + 0.3 + rh * 0.35, d / 2 + 0.03, 0.01); A.box(0.55, 0.55, 0.1, mWin, 0, h + 0.3 + rh * 0.35, d / 2 + 0.04, 0);
      void seed;
    });
  };
  const pine = (x: number, z: number, s: number) => {
    const y0 = groundAt(x, z);
    A.cyl(0.18 * s, 1.2 * s, mTrunk, x, y0 + 0.6 * s, z, [0, 0, 0], 8);
    [[2.2, 2.6, 1.0], [1.7, 2.2, 2.4], [1.15, 1.9, 3.6]].forEach(([r, h, y], k) => {
      A.cyl(r * s, h * s, k % 2 ? mPine2 : mPine, x, y0 + (y + h / 2) * s, z, [0, rnd(x + z + k) * 2, 0], 9, 0);
      A.cyl(r * 0.62 * s, h * 0.55 * s, mSnow, x, y0 + (y + h * 0.62) * s, z, [0, rnd(x + k) * 2, 0], 9, 0);
    });
  };

  // ---------- the street: the family house first, then the neighbours ----------
  chalet(HOUSE.x, HOUSE.z, HOUSE.w, HOUSE.d, HOUSE.h, 0, walls[0], 1);
  const north: [number, number, number, number][] = [[-12, -9, 6, 0], [12, -9.5, 6.5, 0], [24, -10, 5.5, 0], [36, -9.5, 7, 0], [-38, -10, 6, 0], [48, -11, 6, 0]];
  north.forEach(([x, z, w], i) => chalet(x, z, w, 5.5, 3 + (i % 2) * 0.6, 0, walls[(i + 1) % walls.length], i + 2));
  const south: [number, number, number, number][] = [[-14, 9.5, 6, Math.PI], [26, 10, 6, Math.PI], [-30, 10.5, 5.5, Math.PI]];   // lake side, facing the street
  south.forEach(([x, z, w, ry], i) => chalet(x, z, w, 5, 3, ry, walls[(i + 3) % walls.length], i + 9));
  // the school (bigger, red, a sign)
  chalet(SCHOOL.x, SCHOOL.z, SCHOOL.w, SCHOOL.d, SCHOOL.h, 0, mSchool, 20);
  // the garden: a low fence, the snowman
  { const { x0, x1, z0 } = GARDEN;
    for (let x = x0; x <= x1 + 0.01; x += 0.7) { if (Math.abs(x) < 0.6) continue; A.box(0.09, 0.8, 0.09, mPlank, x, groundAt(x, z0) + 0.4, z0 + 2.7, 0.01); }
    A.box(x1 - x0, 0.08, 0.06, mPlank, 0, 0.6, z0 + 2.7, 0); A.box(x1 - x0, 0.08, 0.06, mPlank, 0, 0.3, z0 + 2.7, 0);
    const sx = 2.3, sz = -5.2, y = groundAt(sx, sz);
    A.ball(0.55, mSnow, sx, y + 0.45, sz); A.ball(0.4, mSnow, sx, y + 1.18, sz); A.ball(0.28, mSnow, sx, y + 1.7, sz);
    A.cyl(0.05, 0.3, mCarrot, sx, y + 1.7, sz + 0.38, [Math.PI / 2, 0, 0], 8, 0.005);
    [-0.1, 0.1].forEach((dx) => A.ball(0.035, mCoal, sx + dx, y + 1.8, sz + 0.25)); [0.1, -0.08].forEach((dy, k) => A.ball(0.04, mCoal, sx, y + 1.2 + dy + k * 0.18, sz + 0.39));
    [-1, 1].forEach((s) => A.cyl(0.025, 0.8, mTrunk, sx + s * 0.6, y + 1.35, sz, [0, 0, s * 1.0], 5));
    A.cyl(0.32, 0.08, mRed, sx, y + 1.5, sz, [0, 0, 0], 16); }       // a red scarf on the snowman (the accent)
  // the bus stop
  { const { x, z } = BUS_STOP, y = groundAt(x, z);
    [[-1.6, -0.6], [1.6, -0.6], [-1.6, 0.6], [1.6, 0.6]].forEach(([dx, dz]) => A.box(0.1, 2.4, 0.1, mMetal, x + dx, y + 1.2, z + dz, 0.01));
    A.box(3.6, 0.12, 1.6, mMetal, x, y + 2.45, z, 0.02); A.box(3.7, 0.2, 1.7, mSnow, x, y + 2.6, z, 0.06);
    A.box(3.2, 1.8, 0.05, mGlass, x, y + 1.25, z + 0.6, 0); A.box(2.6, 0.08, 0.4, mPlank, x, y + 0.5, z + 0.35, 0.01);
    A.cyl(0.05, 2.6, mMetal, x + 2.2, y + 1.3, z - 0.4, [0, 0, 0], 8); }
  // lamp posts along the street
  for (let x = -44; x <= 50; x += 11) { const z = -3.8, y = groundAt(x, z);
    A.cyl(0.07, 3.6, mMetal, x, y + 1.8, z, [0, 0, 0], 8); A.box(0.36, 0.42, 0.36, mMetal, x, y + 3.75, z, 0.02); A.box(0.26, 0.3, 0.26, mLamp, x, y + 3.72, z, 0.01); A.box(0.45, 0.06, 0.45, mSnow, x, y + 3.99, z, 0.02); }
  // the pontoon onto the ice, and the buoy in the swimming hole
  { const { x, z0, z1, w } = PONTOON;
    for (let z = z0; z <= z1; z += 0.28) A.box(w, 0.07, 0.24, mPlank, x, ICE_Y + 0.42, z, 0.01);
    for (let z = z0; z <= z1 + 0.01; z += 3) [-1, 1].forEach((s) => A.cyl(0.1, 1.5, mTrunk, x + s * (w / 2 - 0.05), ICE_Y + 0.0, z, [0, 0, 0], 8));
    A.box(w, 0.06, z1 - z0, mSnow, x, ICE_Y + 0.49, (z0 + z1) / 2, 0.02);
    A.ball(0.32, mRed, BUOY.x, ICE_Y - 0.06, BUOY.z, [1, 0.7, 1]); A.cyl(0.33, 0.1, mWhite, BUOY.x, ICE_Y + 0.05, BUOY.z, [0, 0, 0], 16); }
  // pines: behind the village, along the shore, on the hill
  for (let i = 0; i < 70; i++) { const x = -90 + rnd(i) * 180, z = -16 - rnd(i + 70) * 60; if (Math.abs(x - SCHOOL.x) < 10 && z > -20) continue; pine(x, z, 0.9 + rnd(i + 140) * 0.8); }
  for (let i = 0; i < 18; i++) { const x = -70 + rnd(i + 300) * 140; if (Math.abs(x - PONTOON.x) < 6 || Math.abs(x) < 5) continue; const z = 12.5 + rnd(i + 330) * 2.5; pine(x, z, 0.7 + rnd(i + 360) * 0.5); }
  // mountains: far all around the lake and behind the village (faceted cones, white tops)
  // a ring of peaks 450-650 m away (the fog turns them blue), each with a white top that follows its cone
  const mRock = flatPaint("#7d93bd", 0.95), mRock2 = flatPaint("#6b80a8", 0.95);
  // (their own builder, WITHOUT cast shadow: with the low winter sun they threw a huge band of shadow over the lake)
  const M = new Builder();
  const mtn = (x: number, z: number, r: number, h: number, k: number) => { const ry = rnd(k) * 3;
    M.cyl(r, h, k % 2 ? mRock : mRock2, x, h / 2 - 4, z, [0, ry, 0], 7, 0); M.cyl(r * 0.36, h * 0.36, mSnow, x, h - 4 - h * 0.18 + 0.4, z, [0, ry, 0], 7, 0); };
  for (let k = 0; k < 22; k++) { const a = (k / 22) * Math.PI * 2 + rnd(k) * 0.2, d = 470 + rnd(k + 40) * 180;
    mtn(Math.cos(a) * d, Math.sin(a) * d, 70 + rnd(k + 80) * 60, 70 + rnd(k + 120) * 90, k); }
  root.add(M.done(false));

  const set = A.done();
  root.add(set);
  // signs (canvas, not merged): the school, the bus stop, GLACE DANGEREUSE on the shore
  const sign = (mat: THREE.Material, w: number, h: number, p: T3, ry = 0, post = 0) => {
    const g = new THREE.Group(); const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.06), [mPlank, mPlank, mPlank, mPlank, mat, mPlank]); b.position.y = post + h / 2; b.castShadow = true; g.add(b);
    if (post > 0) { const ps = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, post + h * 0.5, 8), mTrunk); ps.position.y = (post + h * 0.5) / 2; ps.position.z = -0.06; ps.castShadow = true; g.add(ps); }
    g.position.set(...p); g.rotation.y = ry; root.add(g); return g; };
  sign(signMat("ÉCOLE", "#f6efe0", "#7a2a20"), 4, 1.1, [SCHOOL.x, groundAt(SCHOOL.x, SCHOOL.z) + SCHOOL.h + 0.5, SCHOOL.z + SCHOOL.d / 2 + 0.1]);
  sign(signMat("ARRÊT", "#2c5fa8", "#ffffff", 384, 160, 70), 0.9, 0.38, [BUS_STOP.x + 2.2, groundAt(BUS_STOP.x, BUS_STOP.z) + 2.4, BUS_STOP.z - 0.35]);
  const danger = signMat("GLACE\nDANGEREUSE", "#ffffff", "#c62828", 512, 300, 80);
  [[-6, 0.4], [3, -0.2], [13, 0.3], [24, -0.3]].forEach(([x, ry]) => { const z = shoreAt(x) - 1.6; sign(danger, 1.3, 0.76, [x, groundAt(x, z), z], Math.PI + ry, 0.9); });
  inkOutline(root, { width: 0.03, min: 1.5, max: 5 });

  const tmp = new THREE.Vector3();
  return { root, L, PAL, ice, water,
    /** every frame: shadow box fitted to the frame, ink colour */
    update: (_F: number, cam: THREE.PerspectiveCamera) => { L.fit(cam, 70, 14); INK.color.set("#1e2640"); void tmp; } };
};
