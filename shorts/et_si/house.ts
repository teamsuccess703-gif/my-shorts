// Et si · SET B: the family house, inside, as a cut-away doll's house: three rooms side by side, open at the front (+z, the camera side).
//   kitchen x −9…−4.5 · living room x −4.5…3 · Hugo's bedroom x 3…8. Floor at y = 0, back wall at z = 0, rooms 5 m deep, 2.8 m high.
//   const H = mountHouse(scene, gl);  every frame: H.update(F, cam).  H.spots: where things are (for the acting).
import * as THREE from "three";
import { Builder } from "../../kit/builder";
import { paintedWood, flatPaint } from "../../kit/painted_wood";
import { inkOutline, INK } from "../../kit/ink";
import { palette, mountLight, worldMat } from "../../kit/light";

type T3 = [number, number, number];
export const ROOMS = { kitchen: { x0: -9, x1: -4.5 }, living: { x0: -4.5, x1: 3 }, bedroom: { x0: 3, x1: 8 } };
export const ROOM_H = 2.8, ROOM_D = 5;
/** where the furniture is (metres): for the acting */
export const SPOTS = {
  sofa: { x: -0.4, z: 0.85, seatY: 0.48 }, armchair: { x: -3.4, z: 2.0, ry: 0.7, seatY: 0.48 }, tv: { x: 2.75, z: 1.6 }, thermostat: { x: 1.7, y: 1.5 },
  bed: { x: 6.7, z: 0.62, topY: 0.6 }, desk: { x: 4.7, z: 0.42, topY: 0.76 }, wardrobe: { x: 3.35, z: 2.1 }, bedroomWindow: { x: 4.7, y: 1.55 },
  fridge: { x: -5.25, z: 0.4 }, kitchenTable: { x: -7.2, z: 2.8 },
};

const canvasMat = (w: number, h: number, draw: (g: CanvasRenderingContext2D) => void, basic = false) => {
  const c = document.createElement("canvas"); c.width = w; c.height = h; draw(c.getContext("2d")!);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  return basic ? new THREE.MeshBasicMaterial({ map: t }) : new THREE.MeshStandardMaterial({ map: t, roughness: 0.7 });
};
/** a tartan plaid */
const tartan = (a: string, b: string, line: string) => canvasMat(256, 256, (g) => {
  g.fillStyle = a; g.fillRect(0, 0, 256, 256); g.globalAlpha = 0.55; g.fillStyle = b;
  for (let i = 0; i < 4; i++) { g.fillRect(i * 64 + 8, 0, 26, 256); g.fillRect(0, i * 64 + 8, 256, 26); }
  g.globalAlpha = 0.8; g.fillStyle = line; for (let i = 0; i < 4; i++) { g.fillRect(i * 64 + 48, 0, 4, 256); g.fillRect(0, i * 64 + 48, 256, 4); } });
/** the snowy view seen through the windows (unlit, painted) */
export const outside = () => canvasMat(2048, 512, (g) => {
  const sky = g.createLinearGradient(0, 0, 0, 512); sky.addColorStop(0, "#6f9bd6"); sky.addColorStop(0.62, "#d8e6f5"); sky.addColorStop(0.63, "#f4f7fc"); sky.addColorStop(1, "#dfe8f4");
  g.fillStyle = sky; g.fillRect(0, 0, 2048, 512);
  g.fillStyle = "#9fb3d4"; for (let i = 0; i < 9; i++) { const x = i * 250 + 40; g.beginPath(); g.moveTo(x - 160, 330); g.lineTo(x, 170 + (i % 3) * 30); g.lineTo(x + 160, 330); g.fill(); }
  g.fillStyle = "#ffffff"; for (let i = 0; i < 9; i++) { const x = i * 250 + 40, top = 170 + (i % 3) * 30; g.beginPath(); g.moveTo(x - 45, top + 45); g.lineTo(x, top); g.lineTo(x + 45, top + 45); g.fill(); }
  g.fillStyle = "#2f5a48"; for (let i = 0; i < 26; i++) { const x = i * 81 + 20, h = 60 + (i % 4) * 18; g.beginPath(); g.moveTo(x - 22, 330); g.lineTo(x, 330 - h); g.lineTo(x + 22, 330); g.fill(); }
  g.fillStyle = "#f4f7fc"; g.fillRect(0, 326, 2048, 200);
  g.fillStyle = "rgba(255,255,255,0.9)"; for (let i = 0; i < 160; i++) { g.beginPath(); g.arc((i * 137) % 2048, (i * 61) % 320, 2 + (i % 3), 0, Math.PI * 2); g.fill(); } }, true);

export const mountHouse = (scene: THREE.Scene, gl: THREE.WebGLRenderer) => {
  gl.toneMapping = THREE.NeutralToneMapping; gl.toneMappingExposure = 1.0;
  const PAL = palette("#fbf3e6", "#6a5a52", "#c62828");
  const L = mountLight(scene, gl, PAL, { sun: [0.35, 0.8, 0.6], strength: 2.2, fill: 0.75, warm: "#ffe6c4", soft: 2.2, skyCol: "#e9e2ff", groundCol: "#f6e6cf" });
  scene.background = new THREE.Color("#2a2433");
  const root = new THREE.Group(); scene.add(root);
  const A = new Builder();
  const T = 0.15, H = ROOM_H, D = ROOM_D;

  // ---------- materials ----------
  const mFloor = paintedWood({ base: "#b07a4a", width: 0.18, metres: 3, seed: 61 }), mTiles = flatPaint("#e6e1d6", 0.5);
  const mWallK = flatPaint("#f1dd9a", 0.85), mWallL = flatPaint("#a9c9b3", 0.85), mWallB = flatPaint("#9dbbe0", 0.85);
  const mCut = flatPaint("#3a2a22", 0.9), mSkirt = flatPaint("#f4efe4", 0.6), mFrame = flatPaint("#f6f2ea", 0.5);
  const mSofa = flatPaint("#4f7fa8", 0.8), mSofa2 = flatPaint("#41698d", 0.8), mArm = flatPaint("#c8963e", 0.8), mWoodD = paintedWood({ base: "#6e4529", width: 0.12, metres: 1.2, seed: 71 });
  const mWoodL = paintedWood({ base: "#d6b48a", width: 0.14, metres: 1.4, seed: 81 }), mWhite = flatPaint("#f2f3f5", 0.35), mGrey = flatPaint("#6a6f78", 0.5), mBlack = flatPaint("#1c1d22", 0.4);
  const mRug = flatPaint("#c9584a", 0.95), mRug2 = flatPaint("#e7c46a", 0.95), mBlanket = flatPaint("#e07a2e", 0.85), mPillow = flatPaint("#fbfaf6", 0.8);
  const mRed = flatPaint("#c62828", 0.6), mBasket = flatPaint("#a87c4a", 0.9), mLampShade = worldMat("#fff0cf", { emissive: "#ffd79a", e: 0.7 }), mScreen = worldMat("#2c4a7a", { emissive: "#5b8fd6", e: 0.6 });
  const mPlaidA = tartan("#d9a52e", "#8a3b22", "#fff2d0"), mPlaidB = tartan("#b33a3a", "#2c3e66", "#f4e6c8"), mGreen = flatPaint("#4c8a5a", 0.8);

  // ---------- shell: floor slab, back wall with windows, side and partition walls with doorways (front edges dark: a cut-away) ----------
  A.box(17.6, 0.3, D + 0.2, mCut, -0.5, -0.15, D / 2 - 0.05, 0);                       // the slab (its front face is the cut)
  A.box(ROOMS.kitchen.x1 - ROOMS.kitchen.x0, 0.02, D, mTiles, (ROOMS.kitchen.x0 + ROOMS.kitchen.x1) / 2, 0.01, D / 2, 0);
  A.box(ROOMS.bedroom.x0 - ROOMS.living.x0 + 5, 0.02, D, mFloor, (ROOMS.living.x0 + ROOMS.bedroom.x1) / 2, 0.01, D / 2, 0);
  /** back wall of one room, holes for the windows [centre x, width, height, sill] */
  const openable: { cx: number; w: number; h: number; sill: number }[] = [];
  const backWall = (x0: number, x1: number, m: THREE.Material, wins: [number, number, number, number][], canOpen = false) => {
    const z = -T / 2; let x = x0;
    for (const [cx, w, h, sill] of [...wins].sort((a, b) => a[0] - b[0])) {
      const a = cx - w / 2, b = cx + w / 2;
      if (a > x) A.box(a - x, H, T, m, (x + a) / 2, H / 2, z, 0);
      A.box(w, sill, T, m, cx, sill / 2, z, 0); A.box(w, H - sill - h, T, m, cx, (H + sill + h) / 2, z, 0);
      // frame, cross bars, sill
      A.box(w + 0.12, 0.08, 0.1, mFrame, cx, sill, 0.02, 0.01); A.box(w + 0.12, 0.08, 0.1, mFrame, cx, sill + h, 0.02, 0.01);
      A.box(0.08, h, 0.1, mFrame, a, sill + h / 2, 0.02, 0.01); A.box(0.08, h, 0.1, mFrame, b, sill + h / 2, 0.02, 0.01);
      if (canOpen) openable.push({ cx, w, h, sill });   // two casements that swing into the room (built below, not merged)
      else { A.box(0.05, h, 0.05, mFrame, cx, sill + h / 2, -0.03, 0); A.box(w, 0.05, 0.05, mFrame, cx, sill + h * 0.55, -0.03, 0); }
      A.box(w + 0.3, 0.06, 0.22, mFrame, cx, sill - 0.04, 0.08, 0.01);
      x = b;
    }
    if (x1 > x) A.box(x1 - x, H, T, m, (x + x1) / 2, H / 2, z, 0);
    A.box(x1 - x0, 0.1, 0.03, mSkirt, (x0 + x1) / 2, 0.05, 0.015, 0);                       // skirting board
  };
  backWall(ROOMS.kitchen.x0, ROOMS.kitchen.x1, mWallK, [[-7.4, 1.1, 0.95, 1.2]]);
  backWall(ROOMS.living.x0, ROOMS.living.x1, mWallL, [[-2.9, 1.4, 1.3, 0.85]], true);
  backWall(ROOMS.bedroom.x0, ROOMS.bedroom.x1, mWallB, [[SPOTS.bedroomWindow.x, 1.5, 1.4, 0.85]], true);
  /** a wall across the house at x (from the back to the front), a doorway from zA to zB; the two faces get the two rooms' colours */
  const sideWall = (x: number, mL: THREE.Material, mR: THREE.Material, door?: [number, number]) => {
    const seg = (z0: number, z1: number, y0: number, y1: number) => { A.box(T / 2, y1 - y0, z1 - z0, mL, x - T / 4, (y0 + y1) / 2, (z0 + z1) / 2, 0); A.box(T / 2, y1 - y0, z1 - z0, mR, x + T / 4, (y0 + y1) / 2, (z0 + z1) / 2, 0); };
    if (door) { seg(-T, door[0], 0, H); seg(door[1], D, 0, H); seg(door[0], door[1], 2.15, H); A.box(T + 0.06, 0.08, door[1] - door[0] + 0.16, mFrame, x, 2.15, (door[0] + door[1]) / 2, 0.01); }
    else seg(-T, D, 0, H);
    A.box(T + 0.02, H, 0.06, mCut, x, H / 2, D + 0.03, 0);                                     // the cut, seen from the front
  };
  sideWall(ROOMS.kitchen.x0, mWallK, mWallK); sideWall(ROOMS.bedroom.x1, mWallB, mWallB);
  sideWall(ROOMS.living.x0, mWallK, mWallL, [3.0, 4.0]); sideWall(ROOMS.bedroom.x0, mWallL, mWallB, [3.2, 4.2]);
  A.box(17.6, 0.1, 0.25, mCut, -0.5, H + 0.05, -0.05, 0);                                       // top edge of the back wall
  // the view outside (unlit painting) behind the back wall
  const view = new THREE.Mesh(new THREE.PlaneGeometry(18, 4.5), outside()); view.position.set(-0.5, 1.4, -1.0); view.scale.y = 0.67; view.userData.noInk = true; root.add(view);
  // night over the view (evening scenes): a dark blue veil in front of the painting
  const nightVeil = new THREE.Mesh(new THREE.PlaneGeometry(18, 3.2), new THREE.MeshBasicMaterial({ color: "#0e1838", transparent: true, opacity: 0, depthWrite: false })); nightVeil.position.set(-0.5, 1.4, -0.95); nightVeil.userData.noInk = true; root.add(nightVeil);
  // the openable casements (living room [0], bedroom [1]): each half hinged on its outer side, glass + frame
  const glassMat = new THREE.MeshStandardMaterial({ color: "#cfe6f5", transparent: true, opacity: 0.25, roughness: 0.05 });
  const casements = openable.map(({ cx, w, h, sill }) => [-1, 1].map((s) => {
    const hinge = new THREE.Group(); hinge.position.set(cx + s * w / 2, sill + h / 2, -0.02); root.add(hinge);
    const pw = w / 2, fr = (ww: number, hh: number, x: number, y: number) => { const b = new THREE.Mesh(new THREE.BoxGeometry(ww, hh, 0.05), mFrame); b.position.set(x, y, 0); b.castShadow = true; hinge.add(b); };
    fr(0.05, h, -s * pw, 0); fr(0.05, h, -s * 0.02, 0); fr(pw, 0.05, -s * pw / 2, h / 2 - 0.03); fr(pw, 0.05, -s * pw / 2, -h / 2 + 0.03); fr(pw, 0.04, -s * pw / 2, h * 0.05);
    const gl2 = new THREE.Mesh(new THREE.PlaneGeometry(pw - 0.06, h - 0.06), glassMat); gl2.position.set(-s * pw / 2, 0, 0); gl2.userData.noInk = true; hinge.add(gl2);
    return { hinge, s }; }));

  // ---------- KITCHEN ----------
  { const k = ROOMS.kitchen;
    A.box(2.9, 0.88, 0.6, mWhite, k.x0 + 1.55, 0.44, 0.32, 0.02); A.box(3.0, 0.06, 0.66, mGrey, k.x0 + 1.55, 0.91, 0.33, 0.01);   // counter
    A.box(0.6, 0.04, 0.4, mBlack, -7.4, 0.93, 0.32, 0.01); A.cyl(0.02, 0.3, mGrey, -7.4, 1.08, 0.1, [0, 0, 0], 8);                  // sink + tap
    [-8.4, -6.3].forEach((x) => A.box(1.0, 0.7, 0.36, mWhite, x, 2.05, 0.2, 0.02));                                                  // wall cupboards
    for (let i = 0; i < 4; i++) A.box(0.03, 0.5, 0.02, mGrey, k.x0 + 0.6 + i * 0.7, 0.55, 0.63, 0);                                  // handles
    // the FRIDGE (the socks go in it)
    const f = SPOTS.fridge; A.box(0.78, 1.9, 0.7, mWhite, f.x, 0.95, f.z, 0.06); A.box(0.76, 0.02, 0.02, mGrey, f.x, 1.25, f.z + 0.36, 0);
    A.box(0.04, 0.5, 0.05, mGrey, f.x - 0.3, 1.55, f.z + 0.38, 0.01); A.box(0.04, 0.4, 0.05, mGrey, f.x - 0.3, 0.95, f.z + 0.38, 0.01);
    [[0.1, 1.6, mRed], [0.2, 1.45, mRug2], [-0.05, 1.4, mGreen]].forEach(([dx, y, m]) => A.ball(0.035, m as THREE.Material, f.x + (dx as number), y as number, f.z + 0.36, [1, 1, 0.4]));   // magnets
    // table and two chairs, a fruit bowl
    const t = SPOTS.kitchenTable; A.box(1.3, 0.06, 0.85, mWoodL, t.x, 0.75, t.z, 0.02);
    [[-0.55, -0.32], [0.55, -0.32], [-0.55, 0.32], [0.55, 0.32]].forEach(([dx, dz]) => A.box(0.06, 0.72, 0.06, mWoodL, t.x + dx, 0.36, t.z + dz, 0.01));
    [-1, 1].forEach((s) => { const cx = t.x + s * 0.95; A.box(0.45, 0.05, 0.45, mWoodD, cx, 0.46, t.z, 0.01); A.box(0.05, 0.5, 0.45, mWoodD, cx + s * 0.2, 0.72, t.z, 0.01);
      [[-0.18, -0.18], [0.18, -0.18], [-0.18, 0.18], [0.18, 0.18]].forEach(([dx, dz]) => A.box(0.04, 0.44, 0.04, mWoodD, cx + dx, 0.22, t.z + dz, 0)); });
    A.cyl(0.18, 0.08, mWhite, t.x, 0.82, t.z, [0, 0, 0], 16, 0.12); [[0.05, 0.03, mRed], [-0.06, 0.02, mRug2], [0, -0.06, mGreen]].forEach(([dx, dz, m]) => A.ball(0.06, m as THREE.Material, t.x + (dx as number), 0.9, t.z + (dz as number)));
    A.box(1.6, 0.01, 1.2, mRug2, t.x, 0.025, t.z, 0); }

  // ---------- LIVING ROOM ----------
  { A.box(3.4, 0.015, 2.3, mRug, -0.6, 0.025, 2.4, 0); A.box(3.0, 0.016, 1.9, mRug2, -0.6, 0.026, 2.4, 0);
    // the sofa against the back wall, two plaids over it
    const s = SPOTS.sofa;
    A.box(2.4, 0.42, 0.9, mSofa, s.x, 0.25, s.z, 0.08); A.box(2.4, 0.75, 0.25, mSofa2, s.x, 0.7, s.z - 0.38, 0.08);
    [-1, 1].forEach((k) => A.box(0.25, 0.62, 0.95, mSofa2, s.x + k * 1.25, 0.33, s.z, 0.08));
    [-0.6, 0.6].forEach((dx) => A.box(1.1, 0.12, 0.75, mSofa, s.x + dx, 0.5, s.z + 0.05, 0.05));
    A.box(0.9, 0.05, 0.85, mPlaidA, s.x + 0.65, 1.08, s.z - 0.22, 0.02, [0.5, 0, 0]); A.box(0.9, 0.5, 0.04, mPlaidA, s.x + 0.65, 0.85, s.z - 0.55, 0.01);
    A.box(0.7, 0.04, 0.9, mPlaidB, s.x - 1.25, 0.66, s.z, 0.02); A.box(0.04, 0.45, 0.9, mPlaidB, s.x - 1.42, 0.42, s.z, 0.01);
    A.box(0.4, 0.35, 0.14, mRed, s.x - 0.8, 0.72, s.z - 0.18, 0.06, [-0.25, 0, 0.1]);                                   // cushion
    // coffee table, a mug
    A.box(1.2, 0.06, 0.6, mWoodD, s.x, 0.42, 2.15, 0.02); [[-0.52, -0.24], [0.52, -0.24], [-0.52, 0.24], [0.52, 0.24]].forEach(([dx, dz]) => A.box(0.05, 0.4, 0.05, mWoodD, s.x + dx, 0.2, 2.15 + dz, 0));
    A.cyl(0.045, 0.1, mWhite, s.x + 0.3, 0.5, 2.1, [0, 0, 0], 12);
    // the TV on its cabinet against the right wall, screen towards the sofa
    const tv = SPOTS.tv; A.box(0.5, 0.5, 1.6, mWoodD, tv.x, 0.25, tv.z, 0.02); A.box(0.08, 0.72, 1.24, mBlack, tv.x + 0.05, 0.95, tv.z, 0.02);
    A.box(0.02, 0.62, 1.12, mScreen, tv.x, 0.95, tv.z, 0); A.box(0.2, 0.06, 0.3, mBlack, tv.x + 0.05, 0.54, tv.z, 0.01);
    // Mamie's armchair, turned towards the room, her knitting basket with the RED wool and the needles
    const a = SPOTS.armchair;
    A.at([a.x, 0, a.z], [0, a.ry, 0], 1, () => {
      A.box(0.85, 0.42, 0.8, mArm, 0, 0.25, 0, 0.08); A.box(0.85, 0.85, 0.2, mArm, 0, 0.75, -0.38, 0.08);
      [-1, 1].forEach((k) => A.box(0.18, 0.6, 0.8, mArm, k * 0.42, 0.38, 0, 0.07)); A.box(0.6, 0.1, 0.6, flatPaint("#e0b366", 0.8), 0, 0.5, 0.04, 0.04);
      A.cyl(0.2, 0.22, mBasket, 0.75, 0.11, 0.3, [0, 0, 0], 14, 0.16); A.ball(0.12, mRed, 0.75, 0.27, 0.3); A.ball(0.08, mRed, 0.68, 0.3, 0.42);
      A.cyl(0.008, 0.45, mGrey, 0.78, 0.35, 0.25, [0.3, 0, 0.6], 6); A.cyl(0.008, 0.45, mGrey, 0.72, 0.35, 0.3, [-0.2, 0, -0.5], 6);
    });
    // floor lamp, two frames on the wall, a plant
    A.cyl(0.13, 0.04, mBlack, 1.35, 0.02, 0.45, [0, 0, 0], 14); A.cyl(0.02, 1.5, mBlack, 1.35, 0.77, 0.45, [0, 0, 0], 6); A.cyl(0.17, 0.3, mLampShade, 1.35, 1.6, 0.45, [0, 0, 0], 16, 0.23);
    A.box(0.7, 0.5, 0.04, mWoodD, -0.9, 1.75, 0.03, 0.01); A.box(0.6, 0.4, 0.02, flatPaint("#d9e8f5", 0.6), -0.9, 1.75, 0.05, 0); A.box(0.4, 0.55, 0.04, mWoodD, 0.1, 1.8, 0.03, 0.01); A.box(0.32, 0.47, 0.02, flatPaint("#f2c9a0", 0.6), 0.1, 1.8, 0.05, 0);
    A.cyl(0.16, 0.32, flatPaint("#b5653c", 0.8), -4.0, 0.16, 0.5, [0, 0, 0], 12, 0.12); A.ball(0.3, mGreen, -4.0, 0.6, 0.5, [1, 1.3, 1]); }

  // ---------- HUGO'S BEDROOM ----------
  { const b = SPOTS.bed;   // the bed along the back wall, head at the right wall
    A.box(2.1, 0.35, 1.05, mWoodL, b.x, 0.2, b.z, 0.03); A.box(0.08, 0.9, 1.05, mWoodL, b.x + 1.06, 0.45, b.z, 0.02);
    A.box(2.0, 0.18, 1.0, mWhite, b.x, 0.45, b.z, 0.05); A.box(1.5, 0.08, 1.06, mBlanket, b.x - 0.25, 0.56, b.z, 0.04); A.box(0.08, 0.35, 1.06, mBlanket, b.x - 1.0, 0.4, b.z, 0.02);
    A.box(0.45, 0.14, 0.7, mPillow, b.x + 0.72, 0.6, b.z, 0.06);
    // the desk under the big window (the "bip-bip" will sit on it), a chair, a desk lamp, books
    const d = SPOTS.desk; A.box(1.3, 0.05, 0.62, mWoodL, d.x, d.topY, d.z, 0.01);
    [[-0.6, -0.26], [0.6, -0.26], [-0.6, 0.26], [0.6, 0.26]].forEach(([dx, dz]) => A.box(0.05, d.topY, 0.05, mWoodL, d.x + dx, d.topY / 2, d.z + dz, 0));
    A.box(0.45, 0.05, 0.45, mRed, d.x, 0.46, d.z + 0.7, 0.02); A.box(0.45, 0.45, 0.05, mRed, d.x, 0.72, d.z + 0.92, 0.02); A.cyl(0.03, 0.44, mGrey, d.x, 0.22, d.z + 0.7, [0, 0, 0], 8);
    A.cyl(0.07, 0.03, mBlack, d.x + 0.45, d.topY + 0.03, d.z - 0.1, [0, 0, 0], 12); A.cyl(0.012, 0.35, mBlack, d.x + 0.45, d.topY + 0.2, d.z - 0.1, [0, 0, 0.3], 6); A.cyl(0.06, 0.12, mLampShade, d.x + 0.38, d.topY + 0.38, d.z - 0.1, [0, 0, 0.8], 12, 0.1);
    [["#3d6fb0", 0], ["#e0b13c", 0.06], ["#4c8a5a", 0.12]].forEach(([c, dx]) => A.box(0.05, 0.24, 0.17, flatPaint(c as string, 0.7), d.x - 0.5 + (dx as number), d.topY + 0.14, d.z - 0.12, 0.01));
    // the wardrobe ("placard") against the left wall
    const w = SPOTS.wardrobe; A.box(0.6, 2.1, 1.2, mWoodL, w.x, 1.05, w.z, 0.03); A.box(0.02, 1.9, 0.01, mWoodD, w.x + 0.31, 1.05, w.z, 0);
    [-0.08, 0.08].forEach((dz) => A.box(0.04, 0.25, 0.03, mGrey, w.x + 0.32, 1.1, w.z + dz, 0.01));
    A.box(2.0, 0.015, 1.3, flatPaint("#3d6fb0", 0.95), 5.5, 0.025, 2.4, 0); }

  const set = A.done(true);
  set.traverse((o) => { if ((o as THREE.Mesh).isMesh) o.receiveShadow = true; });
  root.add(set);
  // the ceiling (a cut-away lid: no cast shadow, or the whole inside would be in its shadow) and its dark front edge
  const ceil = new THREE.Mesh(new THREE.BoxGeometry(17.6, 0.22, D + 0.2), flatPaint("#f3ede2", 0.9)); ceil.position.set(-0.5, H + 0.11, D / 2 - 0.05); ceil.castShadow = false; ceil.receiveShadow = false; root.add(ceil);
  const ceilCut = new THREE.Mesh(new THREE.BoxGeometry(17.6, 0.24, 0.06), mCut); ceilCut.position.set(-0.5, H + 0.11, D + 0.06); ceilCut.castShadow = false; root.add(ceilCut);
  // a mountain poster and the THERMOSTAT (canvas faces, not merged)
  const poster = new THREE.Mesh(new THREE.PlaneGeometry(0.6, 0.85), canvasMat(300, 425, (g) => {
    g.fillStyle = "#1f3b66"; g.fillRect(0, 0, 300, 425); g.fillStyle = "#ffffff"; g.beginPath(); g.moveTo(20, 330); g.lineTo(150, 110); g.lineTo(280, 330); g.fill();
    g.fillStyle = "#e07a2e"; g.font = "900 46px Arial Black, Arial"; g.textAlign = "center"; g.fillText("SKI", 150, 395); }));
  poster.position.set(6.4, 1.75, 0.02); root.add(poster);
  const thermo = new THREE.Group(); thermo.position.set(SPOTS.thermostat.x, SPOTS.thermostat.y, 0.03); root.add(thermo);
  const tBox = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.26, 0.04), mWhite); thermo.add(tBox);
  const tCanvas = document.createElement("canvas"); tCanvas.width = 128; tCanvas.height = 96;
  const tTex = new THREE.CanvasTexture(tCanvas); tTex.colorSpace = THREE.SRGBColorSpace;
  const tFace = new THREE.Mesh(new THREE.PlaneGeometry(0.15, 0.11), new THREE.MeshBasicMaterial({ map: tTex })); tFace.position.set(0, 0.03, 0.021); tFace.userData.noInk = true; thermo.add(tFace);
  let tShown = -999;
  /** the thermostat display (°C) */
  const setThermostat = (deg: number) => { if (deg === tShown) return; tShown = deg; const g = tCanvas.getContext("2d")!;
    g.fillStyle = "#16324f"; g.fillRect(0, 0, 128, 96); g.fillStyle = deg >= 23 ? "#ff8a5c" : deg <= 17 ? "#7fd0ff" : "#b6f0c6"; g.font = "900 54px Arial"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(`${deg}°`, 64, 50); tTex.needsUpdate = true; };
  setThermostat(21);
  inkOutline(root, { width: 0.012, min: 1.4, max: 4.5 });

  const sun0 = L.sun.intensity, sky0 = L.sky.intensity;
  /** window k (0 living room, 1 bedroom): 0 = shut, 1 = wide open (the casements swing into the room) */
  const setWindow = (k: number, open: number) => casements[k]?.forEach(({ hinge, s }) => { hinge.rotation.y = s * open * 1.75; });
  /** evening 0..1: the sun goes, warm lamp light stays, night behind the windows */
  const setEvening = (e: number) => { L.sun.intensity = sun0 * (1 - 0.75 * e); L.sky.intensity = sky0 * (1 - 0.35 * e);
    L.sun.color.set("#ffe6c4").lerp(new THREE.Color("#ffb46a"), e); (nightVeil.material as THREE.MeshBasicMaterial).opacity = 0.78 * e; };
  return { root, L, PAL, setThermostat, setWindow, setEvening,
    update: (_F: number, cam: THREE.PerspectiveCamera) => { L.fit(cam, 20, 6); INK.color.set("#2a1e1a"); } };
};
