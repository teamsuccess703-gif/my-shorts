// Et si · SET C: the ski slope above the village. A 2-seat chairlift (stations, pylons, cable, chairs that move), a refuge chalet at the top,
// pines, piste poles, far mountains, and blown snow in the wind.
//   const S = mountSki(scene, gl);  every frame: S.update(F, cam).  chairAt(line, s) = where a chair is (for the acting).
import { dot } from "./snow";
import * as THREE from "three";
import { Builder } from "../../kit/builder";
import { paintedWood, flatPaint } from "../../kit/painted_wood";
import { inkOutline, INK } from "../../kit/ink";
import { palette, mountLight, paintedSky, fog, worldMat } from "../../kit/light";

const rnd = (i: number) => { const v = Math.sin(i * 12.9898 + 4.1) * 43758.5453; return v - Math.floor(v); };

/** the slope rises towards −z: bottom station at z = 14, top station at z = −106 */
export const LIFT = { zB: 14, zT: -106, x: 2.2, pylons: [-6, -26, -46, -66, -86], hPylon: 8.5, hStation: 4.5, spacing: 14, speed: 2.2 };
export const skiGround = (x: number, z: number) => {
  const zz = Math.max(-118, Math.min(14, z));
  const base = 0.38 * (14 - zz) + (z < -118 ? 0.08 * (-118 - z) : 0);
  const ax = Math.min(Math.abs(x), 45), bowl = 0.0025 * ax * ax + 0.03 * Math.max(0, Math.abs(x) - 45), roll = 0.4 * Math.sin(x / 11) * Math.sin(z / 9) * Math.min(1, Math.abs(x) / 8);
  return base + bowl + roll;
};
/** cable height at z on one line (support points: the stations and the pylon tops, a little sag between them) */
const SUP = [LIFT.zB, ...LIFT.pylons, LIFT.zT];
const supH = (i: number) => skiGround(LIFT.x, SUP[i]) + (i === 0 || i === SUP.length - 1 ? LIFT.hStation : LIFT.hPylon);
export const cableY = (z: number) => {
  for (let i = 0; i < SUP.length - 1; i++) { const a = SUP[i], b = SUP[i + 1];
    if (z <= a && z >= b) { const u = (a - z) / (a - b); return supH(i) + (supH(i + 1) - supH(i)) * u - 0.7 * Math.sin(Math.PI * u); } }
  return supH(z > LIFT.zB ? 0 : SUP.length - 1);
};
/** chair on a line (+1 = going up, on the right; −1 = coming down) at distance s along the line (m, from the bottom) */
export const chairAt = (line: 1 | -1, s: number) => { const L = LIFT.zB - LIFT.zT, u = ((s % L) + L) % L, z = line > 0 ? LIFT.zB - u : LIFT.zT + u;
  return { x: line * LIFT.x, y: cableY(z), z, pitch: Math.atan2(cableY(z - 0.5) - cableY(z + 0.5), 1) }; };
/** the seat hangs this far below the cable */
export const SEAT_DROP = 2.35;

export const mountSki = (scene: THREE.Scene, gl: THREE.WebGLRenderer) => {
  gl.toneMapping = THREE.NeutralToneMapping; gl.toneMappingExposure = 1.0;
  // windy afternoon up the mountain: paler sky, grey-blue shade
  const PAL = palette("#f1f4f8", "#5d6b80", "#e07a2e");
  PAL.skyTop.set("#6b8fbf"); PAL.horizon.set("#dbe3ee"); PAL.shadow.set("#62789e");
  const L = mountLight(scene, gl, PAL, { sun: [0.6, 0.45, 0.35], strength: 2.2, fill: 0.7, warm: "#fff0dc", soft: 1.8, skyCol: "#b6c8e6", groundCol: "#f2f5fb" });
  paintedSky(scene, PAL, L.sunDir, { halo: 0.4 }); fog(scene, PAL, 60, 700);
  const root = new THREE.Group(); scene.add(root);

  // ---------- snow ground ----------
  const gGeo = new THREE.PlaneGeometry(420, 420, 210, 210); gGeo.rotateX(-Math.PI / 2); gGeo.translate(0, 0, -50);
  { const p = gGeo.attributes.position, col = new Float32Array(p.count * 3), a = new THREE.Color("#f6f8fc"), b = new THREE.Color("#cdd9ec"), c = new THREE.Color();
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i); p.setY(i, skiGround(x, z));
      const k = Math.max(0, Math.min(1, 0.3 + 0.3 * Math.sin(x / 3.1 + z / 5.3) * Math.sin(z / 2.3) + (Math.abs(x) < 12 ? -0.25 : 0)));   // the groomed piste is smoother and brighter
      c.copy(a).lerp(b, k * 0.6); col[i * 3] = c.r; col[i * 3 + 1] = c.g; col[i * 3 + 2] = c.b; }
    gGeo.setAttribute("color", new THREE.BufferAttribute(col, 3)); gGeo.computeVertexNormals(); }
  const ground = new THREE.Mesh(gGeo, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.85 })); ground.receiveShadow = true; ground.userData.noInk = true; root.add(ground);

  const A = new Builder();
  const mSnow = flatPaint("#f6f9fd", 0.85), mSteel = flatPaint("#6c7686", 0.45), mDark = flatPaint("#2c313b", 0.5), mYellow = flatPaint("#f2b92e", 0.5);
  const mPine = flatPaint("#2e5a48", 0.9), mPine2 = flatPaint("#3c6e58", 0.9), mTrunk = flatPaint("#5a3b28", 0.9), mOrange = flatPaint("#e86a1e", 0.5);
  const mWall = paintedWood({ base: "#9a5f36", width: 0.2, metres: 2.4, seed: 91 }), mRoof = flatPaint("#4d3326", 0.8), mWin = worldMat("#ffd27a", { emissive: "#ffb347", e: 0.9 });
  const mConcrete = flatPaint("#a9adb5", 0.9), mRed = flatPaint("#c62828", 0.5);

  // ---------- pylons ----------
  LIFT.pylons.forEach((z) => { const y0 = skiGround(0, z), top = cableY(z);
    A.box(1.4, 0.5, 1.4, mConcrete, 0, y0 + 0.1, z, 0.02);
    A.cyl(0.28, top - y0 + 0.4, mSteel, 0, (y0 + top) / 2 + 0.2, z, [0, 0, 0], 10, 0.36);
    A.box(2 * LIFT.x + 1.2, 0.3, 0.4, mSteel, 0, top + 0.45, z, 0.02);                 // cross arm
    [-1, 1].forEach((s) => { A.box(0.25, 0.35, 1.6, mDark, s * LIFT.x, top + 0.15, z, 0.03); A.cyl(0.12, 0.08, mYellow, s * LIFT.x, top + 0.15, z + 0.7, [Math.PI / 2, 0, 0], 10); });
    A.box(0.08, top - y0 - 1, 0.08, mYellow, 0.45, (y0 + top) / 2, z + 0.3, 0); });     // ladder rail
  // ---------- stations (bottom and top): a roofed shed, the big wheel ----------
  const station = (z: number, dir: 1 | -1) => { const y0 = skiGround(0, z), h = LIFT.hStation;
    A.box(9, 0.4, 7, mConcrete, 0, y0 + 0.1, z + dir * 1.5, 0.02);
    [[-3.8, -2], [3.8, -2], [-3.8, 3], [3.8, 3]].forEach(([dx, dz]) => A.box(0.3, h + 0.9, 0.3, mSteel, dx, y0 + (h + 0.9) / 2, z + dir * dz, 0.01));
    A.box(9.2, 0.35, 6.6, mRed, 0, y0 + h + 1.1, z + dir * 0.5, 0.04); A.box(9.4, 0.3, 6.8, mSnow, 0, y0 + h + 1.4, z + dir * 0.5, 0.08);
    A.put(new THREE.TorusGeometry(LIFT.x, 0.14, 8, 40).rotateX(Math.PI / 2), mDark, [0, y0 + h, z + dir * 0.0]);
    A.box(2.4, 2.2, 2.4, mWall, -5.6, y0 + 1.1, z + dir * 3, 0.02); A.box(0.9, 0.7, 0.08, mWin, -5.6, y0 + 1.4, z + dir * 3 + 1.22 * -dir, 0); };
  station(LIFT.zB, 1); station(LIFT.zT, -1);
  // ---------- the refuge chalet near the top (warm windows, a sign) ----------
  const RX = 16, RZ = -98, ry0 = skiGround(RX, RZ);
  { const w = 8, d = 6, h = 3.2, rh = 2.6;
    A.box(w + 0.4, 0.7, d + 0.4, mConcrete, RX, ry0 - 0.1, RZ, 0.03); A.box(w, h, d, mWall, RX, ry0 + h / 2 + 0.2, RZ, 0.03);
    // gables at the two x ends: the ridge runs along x
    const s = new THREE.Shape(); s.moveTo(-d / 2, 0); s.lineTo(d / 2, 0); s.lineTo(0, rh); s.closePath();
    const tri = new THREE.ExtrudeGeometry(s, { depth: w, bevelEnabled: false }); tri.translate(0, 0, -w / 2); tri.rotateY(Math.PI / 2);
    A.put(tri, mWall, [RX, ry0 + h + 0.2, RZ]);
    const sl = Math.hypot(d / 2 + 0.5, rh); const pitch = Math.atan2(rh, d / 2);
    [-1, 1].forEach((k) => { A.box(w + 1, 0.18, sl, mRoof, RX, ry0 + h + 0.2 + rh / 2, RZ + k * (d / 4 + 0.1), 0.03, [k * pitch, 0, 0]);
      A.box(w + 1.1, 0.25, sl * 0.98, mSnow, RX, ry0 + h + 0.42 + rh / 2, RZ + k * (d / 4 + 0.1), 0.1, [k * pitch, 0, 0]); });
    [-2.6, 0, 2.6].forEach((dx) => { A.box(1.1, 1.0, 0.1, mWin, RX + dx, ry0 + 1.9, RZ + d / 2 + 0.03, 0); A.box(1.3, 0.12, 0.3, mSnow, RX + dx, ry0 + 1.35, RZ + d / 2 + 0.12, 0.03); });
    A.box(1.2, 2.1, 0.1, flatPaint("#6b2f22", 0.6), RX - w / 2 - 0.03, ry0 + 1.25, RZ, 0.02, [0, Math.PI / 2, 0]);
    A.box(0.8, 1.8, 0.8, mConcrete, RX + 2.5, ry0 + h + 2, RZ - 1, 0.03); }
  // piste poles (orange) on both edges of the groomed run, and pines off the piste
  for (let z = 8; z > -110; z -= 9) [-12, 12].forEach((x) => { const y = skiGround(x, z); A.cyl(0.05, 1.6, mOrange, x, y + 0.8, z, [0, 0, 0], 6); A.cyl(0.055, 0.25, mDark, x, y + 1.3, z, [0, 0, 0], 6); });
  const pine = (x: number, z: number, s: number) => { const y0 = skiGround(x, z);
    A.cyl(0.18 * s, 1.2 * s, mTrunk, x, y0 + 0.6 * s, z, [0, 0, 0], 8);
    [[2.2, 2.6, 1.0], [1.7, 2.2, 2.4], [1.15, 1.9, 3.6]].forEach(([r, h, y], k) => { A.cyl(r * s, h * s, k % 2 ? mPine2 : mPine, x, y0 + (y + h / 2) * s, z, [0, rnd(x + z + k) * 2, 0], 9, 0);
      A.cyl(r * 0.62 * s, h * 0.55 * s, mSnow, x, y0 + (y + h * 0.62) * s, z, [0, rnd(x + k) * 2, 0], 9, 0); }); };
  for (let i = 0; i < 120; i++) { const side = i % 2 ? 1 : -1, x = side * (17 + rnd(i) * 70), z = 20 - rnd(i + 200) * 150; if (Math.abs(x - RX) < 8 && Math.abs(z - RZ) < 8) continue; pine(x, z, 0.8 + rnd(i + 400) * 0.8); }
  // far mountains (no cast shadow)
  const M = new Builder(), mRock = flatPaint("#7d93bd", 0.95), mRock2 = flatPaint("#6b80a8", 0.95);
  for (let k = 0; k < 20; k++) { const a = (k / 20) * Math.PI * 2 + rnd(k) * 0.2, d = 430 + rnd(k + 40) * 160, r = 70 + rnd(k + 80) * 60, h = 90 + rnd(k + 120) * 110, x = Math.cos(a) * d, z = Math.sin(a) * d - 50, ry = rnd(k) * 3;
    M.cyl(r, h, k % 2 ? mRock : mRock2, x, h / 2 - 4, z, [0, ry, 0], 7, 0); M.cyl(r * 0.36, h * 0.36, mSnow, x, h - 4 - h * 0.18 + 0.4, z, [0, ry, 0], 7, 0); }
  root.add(M.done(false));
  root.add(A.done());

  // ---------- the cable (4 lines: up and down, a thin steel tube per span) ----------
  const cableMat = flatPaint("#2c313b", 0.4);
  [-1, 1].forEach((side) => { const pts: THREE.Vector3[] = []; for (let z = LIFT.zB; z >= LIFT.zT; z -= 1) pts.push(new THREE.Vector3(side * LIFT.x, cableY(z) + 0.15, z));
    const tube = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 240, 0.04, 5), cableMat); tube.userData.noInk = true; root.add(tube); });

  // ---------- chairs: 2-seat bench, back, armrests, the safety bar; they move along the cable ----------
  const makeChair = (seed: number) => { const B = new Builder(), mSeat = flatPaint(seed % 3 ? "#2f62c9" : "#c62828", 0.6);
    B.cyl(0.05, SEAT_DROP - 0.3, mSteel, 0, -(SEAT_DROP - 0.3) / 2, 0, [0, 0, 0], 8);                          // hanger
    B.box(0.3, 0.2, 0.3, mDark, 0, 0.05, 0, 0.03);                                                                 // grip on the cable
    B.box(0.08, 0.08, 0.5, mSteel, 0, -SEAT_DROP + 0.95, -0.25, 0.01);
    B.box(1.4, 0.1, 0.55, mSeat, 0, -SEAT_DROP, 0.05, 0.03); B.box(1.4, 0.65, 0.08, mSeat, 0, -SEAT_DROP + 0.38, -0.22, 0.03, [-0.15, 0, 0]);
    [-1, 1].forEach((k) => { B.box(0.06, 0.06, 0.6, mSteel, k * 0.72, -SEAT_DROP + 0.3, 0.05, 0.01); B.box(0.06, 1.0, 0.06, mSteel, k * 0.72, -SEAT_DROP + 0.5, -0.22, 0.01); });
    B.box(1.5, 0.06, 0.06, mSteel, 0, -SEAT_DROP + 1.0, -0.22, 0.01);
    const g = B.done(); const bar = new THREE.Group(); bar.position.set(0, -SEAT_DROP + 1.0, -0.22); g.add(bar);   // the safety bar swings down from the top of the back
    const bm = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.05, 0.05), mSteel); bm.position.set(0, 0, 0.7); bar.add(bm);
    [-0.6, 0.6].forEach((x) => { const a = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.05, 0.7), mSteel); a.position.set(x, 0, 0.35); bar.add(a); });
    bar.rotation.x = -1.1;   // up (open)
    const holder = new THREE.Group(); holder.add(g); return { holder, swing: g, bar }; };
  const nChairs = Math.floor((LIFT.zB - LIFT.zT) / LIFT.spacing);
  const chairs = ([1, -1] as const).flatMap((line) => Array.from({ length: nChairs }, (_, i) => { const c = makeChair(i + (line > 0 ? 0 : 7)); root.add(c.holder); return { ...c, line, i }; }));

  // ---------- blown snow: points that drift with the wind around the camera ----------
  const N = 2600, box = 40, sp = new Float32Array(N * 3), base = new Float32Array(N * 3);
  for (let i = 0; i < N; i++) { base[i * 3] = rnd(i) * box; base[i * 3 + 1] = rnd(i + 5000) * box * 0.6; base[i * 3 + 2] = rnd(i + 9000) * box; }
  const pGeo = new THREE.BufferGeometry(); pGeo.setAttribute("position", new THREE.BufferAttribute(sp, 3));
  const flakes = new THREE.Points(pGeo, new THREE.PointsMaterial({ color: "#ffffff", size: 0.08, map: dot(), transparent: true, opacity: 0.9, depthWrite: false, alphaTest: 0.02 }));
  flakes.frustumCulled = false; flakes.userData.noInk = true; root.add(flakes);

  inkOutline(root, { width: 0.03, min: 1.5, max: 5 });
  // (the chairs were added before the outline: they have their ink too)

  /** wind 0..1 (gusts): pushes the flakes sideways and swings the chairs */
  let wind = 0.5;
  const setWind = (w: number) => { wind = w; };
  /** a chair's position along the line, its sideways swing (rad) and its safety bar (0 = up, 1 = down) */
  const placeChair = (c: (typeof chairs)[number], s: number, swing = 0, barDown = 0) => {
    const p = chairAt(c.line, s); c.holder.position.set(p.x, p.y + 0.15, p.z); c.holder.rotation.set(0, c.line > 0 ? Math.PI : 0, 0);
    c.swing.rotation.set(0, 0, swing); c.bar.rotation.x = -1.1 + 1.1 * barDown; };
  return { root, L, PAL, chairs, setWind, placeChair, refuge: { x: RX, z: RZ, y: ry0 },
    update: (F: number, cam: THREE.PerspectiveCamera, o: { heroSwing?: number; heroBar?: number } = {}) => {
      const t = F / 30;
      L.fit(cam, 60, 14); INK.color.set("#1e2640");
      chairs.forEach((c) => placeChair(c, c.i * LIFT.spacing + t * LIFT.speed, (0.06 + 0.12 * wind) * Math.sin(t * 1.3 + c.i * 0.9 + (c.line > 0 ? 0 : 2)) + (c.line > 0 && c.i === 0 ? (o.heroSwing ?? 0) : 0), c.line > 0 && c.i === 0 ? o.heroBar ?? 1 : c.line > 0 ? 1 : 0));
      // flakes: a box of snow that tiles around the camera, drifting with the wind (+x) and falling a little
      // world-stable: each flake lives in world space and wraps inside a box centred on the camera
      const md = (v: number, m: number) => ((v % m) + m) % m;
      const ox = cam.position.x - box / 2, oy = cam.position.y - box * 0.3, oz = cam.position.z - box / 2, H = box * 0.6;
      const dx = t * (2 + 9 * wind), dy = -t * 0.8;
      for (let i = 0; i < N; i++) {
        sp[i * 3] = ox + md(base[i * 3] + dx + 0.6 * Math.sin(t * 2 + i) - ox, box);
        sp[i * 3 + 1] = oy + md(base[i * 3 + 1] + dy - oy, H);
        sp[i * 3 + 2] = oz + md(base[i * 3 + 2] - oz, box);
      }
      pGeo.attributes.position.needsUpdate = true;
    } };
};
