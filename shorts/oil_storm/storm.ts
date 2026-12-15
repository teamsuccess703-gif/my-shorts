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

/** soft cloud blob (white, alpha): a few overlapping round puffs with a flat-ish bottom */
const cloudTex = (seed: number) => {
  const c = document.createElement("canvas"); c.width = 512; c.height = 256; const g = c.getContext("2d")!;
  for (let i = 0; i < 9; i++) { const x = 90 + hash(i, seed) * 330, y = 150 - hash(i, seed + 9) * 60, r = 50 + hash(i, seed + 3) * 60;
    const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, "rgba(255,255,255,0.95)"); gr.addColorStop(0.65, "rgba(255,255,255,0.75)"); gr.addColorStop(1, "rgba(255,255,255,0)");
    g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
};
const discTex = () => { const c = document.createElement("canvas"); c.width = c.height = 128; const g = c.getContext("2d")!;
  const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(0.42, "rgba(255,255,255,1)"); gr.addColorStop(0.5, "rgba(255,255,255,0.25)"); gr.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = gr; g.fillRect(0, 0, 128, 128); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; };

/** STORM SKY: the moon (disc + glow) and big dark clouds with moonlit edges racing across it. Follows the camera (always at the horizon distance) */
export const makeStormSky = (moonDir: THREE.Vector3, n = 16) => {
  const g = new THREE.Group(), dir = moonDir.clone().normalize();
  const sp = (map: THREE.Texture, color: string, add = false) => { const m = new THREE.SpriteMaterial({ map, color, fog: false, depthWrite: false, transparent: true, toneMapped: !add, blending: add ? THREE.AdditiveBlending : THREE.NormalBlending });
    const s = new THREE.Sprite(m); s.frustumCulled = false; s.renderOrder = -7; g.add(s); return s; };
  const glow = sp(discTex(), "#5a78d0", true), moon = sp(discTex(), "#f2f4ff", true);
  const az0 = Math.atan2(dir.z, dir.x);
  const clouds = Array.from({ length: n }, (_, i) => ({ s: sp(cloudTex(i + 1), "#33457e"), az: az0 + (hash(i, 21) - 0.5) * 2.4, el: 0.1 + hash(i, 22) * 0.5, size: 240 + hash(i, 23) * 260, v: 0.004 + hash(i, 24) * 0.004 }));
  const R = 600, tmp = new THREE.Vector3(), cMoon = new THREE.Color("#9db2ee"), cDark = new THREE.Color("#2c3c74");
  return { g,
    update: (t: number, cam: THREE.Camera, flash: number) => {
      moon.position.copy(cam.position).addScaledVector(dir, R); moon.scale.setScalar(34);
      glow.position.copy(moon.position); glow.scale.setScalar(190); (glow.material as THREE.SpriteMaterial).opacity = 0.55;
      for (const c of clouds) { const az = c.az + c.v * t, el = c.el;
        tmp.set(Math.cos(az) * Math.cos(el), Math.sin(el), Math.sin(az) * Math.cos(el));
        c.s.position.copy(cam.position).addScaledVector(tmp, R * 0.97); c.s.scale.set(c.size, c.size * 0.5, 1);
        // clouds near the moon get a moonlit (lighter) body; a flash lights them all
        const near = Math.max(0, tmp.dot(dir)); const k = Math.min(1, Math.pow(near, 6) * 1.4 + 0.15);
        (c.s.material as THREE.SpriteMaterial).color.copy(cDark).lerp(cMoon, k).lerp(new THREE.Color("#dfe8ff"), 0.7 * flash); }
    } };
};

/** THE BOSUN'S PIPE: a dark wooden bowl with a curved black stem (origin = the bowl) */
export const pipe = () => {
  const g = new THREE.Group(), wood = mt("#5a3218", 0.35), stem = mt("#1c1412", 0.5);
  const bowl = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.022, 0.05, 14), wood); g.add(bowl);
  const ember = new THREE.Mesh(new THREE.CircleGeometry(0.022, 12), new THREE.MeshStandardMaterial({ color: "#ff8a2a", emissive: new THREE.Color("#ff6a10"), emissiveIntensity: 1.6 }));
  ember.rotation.x = -Math.PI / 2; ember.position.y = 0.0255; g.add(ember);
  const s = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.008, 0.13, 8), stem); s.rotation.z = Math.PI / 2 - 0.35; s.position.set(0.07, 0.0, 0); g.add(s);
  return g;
};

/** SPRAY / SPLASH: a burst of white foam puffs; set(k) with k in [0, 1] = life (−1 = hidden). Puffs rise along `dir`, spread and fade */
export const sprayBurst = (n: number, size: number, dir: THREE.Vector3, spread: number, seed: number) => {
  const g = new THREE.Group(), tex = cloudTex(seed + 40);
  const ps = Array.from({ length: n }, (_, i) => { const m = new THREE.SpriteMaterial({ map: tex, color: "#e8f2ff", transparent: true, depthWrite: false, fog: true });
    const s = new THREE.Sprite(m); g.add(s);
    return { s, m, v: new THREE.Vector3((hash(i, seed) - 0.5) * spread, (hash(i, seed + 1) - 0.2) * spread * 0.6, (hash(i, seed + 2) - 0.5) * spread).add(dir), d: hash(i, seed + 3) * 0.25, r: 0.6 + hash(i, seed + 4) * 0.8 }; });
  return Object.assign(g, { set: (k: number) => { g.visible = k >= 0 && k <= 1;
    for (const p of ps) { const q = Math.max(0, Math.min(1, (k - p.d) / (1 - p.d)));
      p.s.position.copy(p.v).multiplyScalar(q).add(new THREE.Vector3(0, -2.2 * q * q, 0)); p.s.scale.setScalar(size * p.r * (0.4 + q)); p.m.opacity = q <= 0 ? 0 : 0.9 * (1 - Math.pow(q, 2)); } } });
};

/** the golden thread of oil: a thin glowing tube from a to b (deck-local), set each frame */
export const oilStream = () => {
  const m = new THREE.MeshStandardMaterial({ color: "#ffcf5a", emissive: new THREE.Color("#e8a020"), emissiveIntensity: 0.9, roughness: 0.25, metalness: 0.1 });
  const tube = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.004, 1, 8, 1, true), m);
  const up = new THREE.Vector3(0, 1, 0);
  return Object.assign(tube, { span: (a: THREE.Vector3, b: THREE.Vector3) => { const d = b.clone().sub(a), L = d.length();
    tube.position.copy(a).addScaledVector(d, 0.5); tube.scale.set(1, L, 1); tube.quaternion.setFromUnitVectors(up, d.normalize()); } });
};

/** a coil of rope held in a hand (origin = the grip) */
export const ropeCoil = () => { const g = new THREE.Group(); const m = mt("#c9a46a");
  for (let i = 0; i < 4; i++) { const t = new THREE.Mesh(new THREE.TorusGeometry(0.15 + 0.008 * i, 0.016, 8, 28), m); t.position.y = -0.15; t.rotation.y = i * 0.25; t.position.x = 0.01 * i; g.add(t); }
  return g; };

/** THE GIANT WAVE: a long hump of water (length W along x) travelling towards local −z.
 *  Local frame: the back slope rises from z = +depth, the crest is at z = 0, the front face falls towards −z.
 *  set(H, curl, t): height (m) and curl (1 = steep front with a white lip thrown forward: it is about to break; 0 = a smooth round hump, the oiled wave) */
export const giantWave = (W = 160, depth = 30) => {
  const nu = 80, nv = 48, geo = new THREE.PlaneGeometry(1, 1, nu, nv), pos = geo.attributes.position, col = new Float32Array(pos.count * 3);
  geo.setAttribute("color", new THREE.BufferAttribute(col, 3));
  // painted, unlit (the night light made it an unreadable black mass): the colours below are the colours on screen
  const m = new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide, fog: true });
  const mesh = new THREE.Mesh(geo, m); mesh.frustumCulled = false;
  const cBase = new THREE.Color("#081634"), cMid = new THREE.Color("#12305f"), cTop = new THREE.Color("#3f7fc0"), cFoam = new THREE.Color("#f2f8ff"), c = new THREE.Color();
  const CREST = 0.55;   // the share of rows on the back slope
  const set = (H: number, curl: number, t: number) => {
    const front = depth * 0.7 * (1 - 0.8 * curl);   // how far the front face reaches (short = steep)
    for (let i = 0; i <= nv; i++) for (let j = 0; j <= nu; j++) {
      const k = i * (nu + 1) + j, u = j / nu, v = i / nv;
      const end = Math.pow(Math.sin(Math.PI * u), 0.5), ripple = 1 + 0.05 * Math.sin(u * 23 + t * 1.3) + 0.03 * Math.sin(u * 51 - t * 2), h = H * end * ripple;
      let y: number, z: number, foam: number;
      if (v <= CREST) { const q = v / CREST; y = h * Math.pow(Math.sin((q * Math.PI) / 2), 1.4); z = depth * (1 - q); foam = Math.max(0, (q - 0.93) / 0.07) * (0.35 + 0.65 * curl); }
      else { const q = (v - CREST) / (1 - CREST);
        y = h * Math.pow(Math.cos((q * Math.PI) / 2), 1.3 - 0.9 * curl); z = -front * q;
        // the lip: thrown forward and curling down over the face
        const lip = curl * Math.sin(Math.PI * Math.min(1, q / 0.4)) * (q < 0.4 ? 1 : 0); z -= 0.28 * h * lip; y -= 0.1 * h * lip * q / 0.4;
        foam = curl * Math.max(0, 1 - q / 0.32) + (1 - curl) * Math.max(0, 1 - q / 0.06) * 0.35; }
      pos.setXYZ(k, (u - 0.5) * W, y - 1.6, z);
      const lv = Math.max(0, y) / Math.max(1, H);
      c.copy(cBase).lerp(cMid, Math.min(1, lv * 1.8)).lerp(cTop, Math.max(0, (lv - 0.5) / 0.5) * 0.75).lerp(cFoam, Math.min(1, foam * (0.75 + 0.25 * Math.sin(u * 90 + v * 7))));
      col[k * 3] = c.r; col[k * 3 + 1] = c.g; col[k * 3 + 2] = c.b;
    }
    pos.needsUpdate = true; (geo.attributes.color as THREE.BufferAttribute).needsUpdate = true; geo.computeVertexNormals(); geo.computeBoundingSphere();
  };
  set(10, 1, 0);
  return Object.assign(mesh, { set });
};

/** THE OIL SLICK: a smooth golden sheen on the water that spreads from where the oil falls (radius set by the film) */
export const oilSlick = () => {
  const m = new THREE.MeshStandardMaterial({ color: "#d9b25a", roughness: 0.08, metalness: 0.55, transparent: true, opacity: 0.42, depthWrite: false, emissive: new THREE.Color("#3a2a08"), emissiveIntensity: 0.6 });
  const d = new THREE.Mesh(new THREE.CircleGeometry(1, 48), m); d.rotation.x = -Math.PI / 2; d.renderOrder = 2; return d;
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
