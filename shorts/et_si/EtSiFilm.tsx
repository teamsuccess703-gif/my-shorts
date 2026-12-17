// Et si · THE FILM composition: one approved set per place (the 3D canvas is rebuilt when the place changes), the cut list of film.ts,
// the cast built every frame, small props, the title, French word-by-word captions.
import React, { useLayoutEffect, useMemo } from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import { buildCharacter, disposeCharacter, type Env } from "../../kit/character/build";
import { applySiteLight } from "../../kit/character/paint";
import { flatPaint } from "../../kit/painted_wood";
import { mountVillage } from "./village";
import { mountHouse } from "./house";
import { mountSki } from "./ski";
import { mountHospital } from "./hospital";
import { makeSnow } from "./snow";
import { makeDog } from "./dog";
import { palette, mountLight } from "../../kit/light";
import { INK } from "../../kit/ink";
import { WIDTH, HEIGHT } from "./layout";
import { D_SCALE } from "./acting";
import { Explain, Explain2, Explain3, Explain4, Label, Alarm, Beep, Stamp, Night, Subscribe } from "./Explain";
import { shotAt, CHUNKS, type Place, type World, type Prop } from "./film";

type V3 = [number, number, number];
type Mounted = { update: (F: number, cam: THREE.PerspectiveCamera, w: World) => void; sun: V3; site: (w: World) => { color: string; ambient: string }; shadow: string };
const lerpHex = (a: string, b: string, t: number) => "#" + new THREE.Color(a).lerp(new THREE.Color(b), t).getHexString();

function mount(place: Place, scene: THREE.Scene, gl: THREE.WebGLRenderer): Mounted {
  if (place === "B") {
    const H = mountHouse(scene, gl);
    return { sun: [0.35, 0.8, 0.6], shadow: "#7d6a5c",
      update: (F, cam, w) => { H.update(F, cam); H.setThermostat(w.thermostat ?? 21); H.setWindow(0, w.windows?.[0] ?? 0); H.setWindow(1, w.windows?.[1] ?? 0); H.setEvening(w.evening ?? 0); },
      site: (w) => ({ color: lerpHex("#fff1dc", "#ffc98a", w.evening ?? 0), ambient: lerpHex("#efe2d0", "#8f80a8", w.evening ?? 0) }) };
  }
  if (place === "C") {
    const S = mountSki(scene, gl);
    return { sun: [0.6, 0.45, 0.35], shadow: "#6f82ad", update: (F, cam, w) => { const wv = Math.min(1, (w.snow?.wind ?? 4) / 9), lf = w.lift ?? F; S.setWind(wv); S.update(lf, cam, { heroBar: 0, heroSwing: -(0.06 + 0.12 * wv) * Math.sin((lf / 30) * 1.3) }); }, site: () => ({ color: "#f6f2ea", ambient: "#c9d6ec" }) };
  }
  if (place === "D") {
    const D = mountHospital(scene, gl);
    return { sun: [0.3, 0.85, 0.55], shadow: "#6a7a84", update: (F, cam, w) => D.update(F, cam, w.bpm ?? 72), site: () => ({ color: "#f8fbff", ambient: "#dfe8ee" }) };
  }
  if (place === "S") return mountUnder(scene, gl);
  // A (and E falls back to the village)
  const V = mountVillage(scene, gl), snow = makeSnow(scene);
  return { sun: [-0.55, 0.42, -0.62], shadow: "#6f82ad",
    update: (F, cam, w) => { V.update(F, cam); snow.update(F, cam, w.snow ?? { amount: 0 }); const g = w.grey ?? 0, im = V.ice.material as THREE.MeshStandardMaterial; im.color.set(lerpHex("#ffffff", "#9aa2ab", g)); im.emissiveIntensity = 0.22 * (1 - 0.8 * g); }, site: (w) => ({ color: lerpHex("#fff3e4", "#7d8fd0", w.night ?? 0), ambient: lerpHex("#cfdcf2", "#4a5688", w.night ?? 0) }) };
}

/** set S: under the ice. The ice is the ceiling at y = 0 with the hole at the origin; dark blue water, a shaft of light through the hole */
function mountUnder(scene: THREE.Scene, gl: THREE.WebGLRenderer): Mounted {
  gl.toneMapping = THREE.NeutralToneMapping; gl.toneMappingExposure = 1.0;
  const L = mountLight(scene, gl, palette("#dff2ff", "#2a4a66", "#c62828"), { sun: [0.15, 1, 0.25], strength: 1.6, fill: 0.9, warm: "#cfeaff", soft: 2.4, skyCol: "#9fd4f2", groundCol: "#123a5a" });
  scene.background = new THREE.Color("#0a2036"); scene.fog = new THREE.Fog("#0e3050", 2.5, 15);
  const root = new THREE.Group(); scene.add(root);
  const sq = new THREE.Shape([new THREE.Vector2(-40, -40), new THREE.Vector2(40, -40), new THREE.Vector2(40, 40), new THREE.Vector2(-40, 40)]);
  const hp = new THREE.Path(); hp.absarc(0, 0, 0.8, 0, Math.PI * 2, true); sq.holes.push(hp);
  const ceil = new THREE.Mesh(new THREE.ShapeGeometry(sq, 48), new THREE.MeshStandardMaterial({ color: "#a9d4ea", emissive: "#4f93bd", emissiveIntensity: 0.55, roughness: 0.6, side: THREE.DoubleSide }));
  ceil.rotation.x = Math.PI / 2; ceil.userData.noInk = true; root.add(ceil);
  for (let i = 0; i < 26; i++) { const a = i * 2.39, r = 1.2 + (i % 7) * 0.9, c = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.01, 0.6 + (i % 4) * 0.5), new THREE.MeshBasicMaterial({ color: "#6f9cbc" }));
    c.position.set(Math.cos(a) * r, -0.012, Math.sin(a) * r); c.rotation.y = a * 1.9; root.add(c); }
  const sky = new THREE.Mesh(new THREE.CircleGeometry(0.8, 32), new THREE.MeshBasicMaterial({ color: "#eaf8ff", side: THREE.DoubleSide })); sky.rotation.x = Math.PI / 2; sky.position.y = 0.06; root.add(sky);
  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.8, 2.6, 9, 32, 1, true), new THREE.MeshBasicMaterial({ color: "#bfe8ff", transparent: true, opacity: 0.11, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide }));
  shaft.position.y = -4.5; root.add(shaft);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(80, 80), new THREE.MeshStandardMaterial({ color: "#0c2a30", roughness: 1 })); floor.rotation.x = -Math.PI / 2; floor.position.y = -8; root.add(floor);
  return { sun: [0.15, 1, 0.25], shadow: "#2a4a66", update: (_F, cam) => { L.fit(cam, 20, 6); INK.color.set("#0e2236"); }, site: () => ({ color: "#bfe0ff", ambient: "#4f7fa8" }) };
}

// ---------- props ----------
const PM = (() => { const m = { snow: flatPaint("#f7fafe", 0.8), wafer: flatPaint("#d9a35b", 0.7), vanilla: flatPaint("#fbf1d6", 0.6), plaidA: flatPaint("#d9a52e", 0.9), plaidB: flatPaint("#b33a3a", 0.9), duvet: flatPaint("#e07a2e", 0.85) }; return m; })();
function propMesh(p: Prop): THREE.Object3D {
  const s = p.s ?? 1;
  if (p.kind === "bip") { const g = new THREE.Group(); const b = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.045, 0.075), flatPaint("#3a3f4a", 0.6)); g.add(b);
    const led = new THREE.Mesh(new THREE.SphereGeometry(0.018, 10, 6), new THREE.MeshBasicMaterial({ color: s > 0.5 ? "#ff2a2a" : "#5a1a1a" })); led.position.set(0.025, 0.028, 0); g.add(led);
    const scr = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.005, 0.045), new THREE.MeshBasicMaterial({ color: "#9fe0a0" })); scr.position.set(-0.02, 0.024, 0); g.add(scr);
    if (s > 0.5) { const glow = new THREE.Mesh(new THREE.SphereGeometry(0.06, 12, 8), new THREE.MeshBasicMaterial({ color: "#ff3030", transparent: true, opacity: 0.35, depthWrite: false })); glow.position.copy(led.position); g.add(glow); }
    g.position.set(...p.at); g.rotation.y = p.rot ?? 0; return g; }
  if (p.kind === "basin") { const g = new THREE.Group(); const b = new THREE.Mesh(new THREE.CylinderGeometry(s, s * 0.8, 0.16, 24, 1, true), flatPaint("#c7ced8", 0.5)); b.material.side = THREE.DoubleSide; b.position.y = 0.08; g.add(b);
    const bot = new THREE.Mesh(new THREE.CircleGeometry(s * 0.8, 24), flatPaint("#c7ced8", 0.5)); bot.rotation.x = -Math.PI / 2; bot.position.y = 0.005; g.add(bot);
    const wtr = new THREE.Mesh(new THREE.CircleGeometry(s * 0.96, 24), new THREE.MeshStandardMaterial({ color: "#8fc7e8", roughness: 0.1, transparent: true, opacity: 0.8 })); wtr.rotation.x = -Math.PI / 2; wtr.position.y = 0.12; g.add(wtr);
    g.position.set(...p.at); return g; }
  if (p.kind === "car") { const g = new THREE.Group(), body = flatPaint("#b8312f", 0.5), dark = flatPaint("#1d2230", 0.6), glass = new THREE.MeshStandardMaterial({ color: "#9fb8d8", roughness: 0.1, transparent: true, opacity: 0.25 });
    const box = (w: number, h: number, d: number, m: THREE.Material, x: number, y: number, z: number) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); o.position.set(x, y, z); o.castShadow = true; g.add(o); return o; };
    box(1.75, 0.55, 4.0, body, 0, 0.62, 0); box(1.7, 0.06, 2.0, body, 0, 1.98, -0.25);
    [[-0.82, 0.75], [0.82, 0.75], [-0.82, -1.15], [0.82, -1.15]].forEach(([x, z]) => box(0.07, 1.05, 0.07, body, x, 1.42, z));
    void glass;
    [[-0.85, 1.3], [0.85, 1.3], [-0.85, -1.3], [0.85, -1.3]].forEach(([x, z]) => { const w = new THREE.Mesh(new THREE.CylinderGeometry(0.33, 0.33, 0.25, 16), dark); w.rotation.z = Math.PI / 2; w.position.set(x, 0.33, z); g.add(w); });
    [-0.6, 0.6].forEach((x) => { const l = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.14, 0.05), new THREE.MeshBasicMaterial({ color: "#fff4c8" })); l.position.set(x, 0.72, 2.02); g.add(l);
      const beam = new THREE.Mesh(new THREE.ConeGeometry(1.4, 7, 20, 1, true), new THREE.MeshBasicMaterial({ color: "#fff2b0", transparent: true, opacity: 0.12, depthWrite: false, side: THREE.DoubleSide })); beam.rotation.x = -Math.PI / 2; beam.position.set(x, 0.6, 5.5); beam.userData.beam = true; g.add(beam); });
    [-0.6, 0.6].forEach((x) => { const l = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.12, 0.05), new THREE.MeshBasicMaterial({ color: "#ff3a2a" })); l.position.set(x, 0.72, -2.02); g.add(l); });
    g.position.set(...p.at); g.rotation.y = p.rot ?? 0; return g; }
  if (p.kind === "dog") { const d = makeDog(); d.pose(p.dog ?? {}); d.g.position.set(...p.at); d.g.rotation.y = p.rot ?? 0; d.g.scale.setScalar(s); return d.g; }
  if (p.kind === "hole") { const g = new THREE.Group();
    const w = new THREE.Mesh(new THREE.CircleGeometry(s, 28), new THREE.MeshStandardMaterial({ color: "#0d2236", roughness: 0.05, metalness: 0.3, polygonOffset: true, polygonOffsetFactor: -6, polygonOffsetUnits: -6 }));
    w.rotation.x = -Math.PI / 2; w.userData.noInk = true; g.add(w);
    for (let i = 0; i < 14; i++) { const a = i * 0.449 + 0.2 * Math.sin(i * 3.1), c = new THREE.Mesh(new THREE.BoxGeometry(0.16 + 0.1 * ((i * 7) % 3), 0.05, 0.1), PM.snow);
      c.position.set(Math.cos(a) * (s + 0.04), 0.015, Math.sin(a) * (s + 0.04)); c.rotation.y = -a; c.rotation.z = 0.2 * Math.sin(i); g.add(c); }
    g.position.set(...p.at); return g; }
  if (p.kind === "ring") { const o = new THREE.Mesh(new THREE.TorusGeometry(s, 0.05, 10, 28), flatPaint(p.color ?? "#c42b2b", 0.85)); o.rotation.x = Math.PI / 2; o.position.set(...p.at); o.castShadow = true; return o; }
  if (p.kind === "igloo") { const g = new THREE.Group(), m = PM.snow, ink = flatPaint("#b9c8dc", 0.9);
    const d = new THREE.Mesh(new THREE.SphereGeometry(s, 28, 14, 0, Math.PI * 2, 0, Math.PI / 2), m); d.castShadow = true; d.receiveShadow = true; g.add(d);
    [0.3, 0.55, 0.78].forEach((a) => { const r = new THREE.Mesh(new THREE.TorusGeometry(s * Math.cos(a) + 0.005, 0.012, 6, 40), ink); r.rotation.x = Math.PI / 2; r.position.y = s * Math.sin(a); g.add(r); });
    const t = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.7, 16, 1, false, 0, Math.PI), m); t.rotation.z = Math.PI / 2; t.rotation.y = Math.PI / 2; t.position.set(0, 0, s - 0.05); g.add(t);
    const hole = new THREE.Mesh(new THREE.CircleGeometry(0.33, 16, 0, Math.PI), flatPaint("#28324a", 1)); hole.position.set(0, 0.01, s + 0.31); g.add(hole);
    g.position.set(...p.at); return g; }
  if ((p.kind === "box") || (p.color && p.size)) { const o = new THREE.Mesh(new THREE.BoxGeometry(...(p.size ?? [0.2, 0.2, 0.2])), flatPaint(p.color ?? "#cccccc", 0.85)); o.position.set(...p.at); o.rotation.y = p.rot ?? 0; o.castShadow = true; o.receiveShadow = true; return o; }
  if (p.kind === "ball" || p.kind === "lump") { const o = new THREE.Mesh(new THREE.SphereGeometry(s, 12, 8), p.color ? flatPaint(p.color, 0.85) : PM.snow); if (p.kind === "lump") o.scale.set(1.2, 0.8, 1); o.position.set(...p.at); o.castShadow = true; return o; }
  if (p.kind === "cone") { const g = new THREE.Group(); const c = new THREE.Mesh(new THREE.ConeGeometry(0.045, 0.14, 12), PM.wafer); c.rotation.x = Math.PI; c.position.y = -0.02; g.add(c);
    const b = new THREE.Mesh(new THREE.SphereGeometry(0.05, 12, 8), PM.vanilla); b.position.y = 0.06; g.add(b); g.scale.setScalar(s); g.position.set(...p.at); return g; }
  const sz = p.size ?? [1, 0.1, 1], o = new THREE.Mesh(new THREE.BoxGeometry(...sz), p.kind === "duvet" ? PM.duvet : p.kind === "plaidA" ? PM.plaidA : PM.plaidB);
  o.position.set(...p.at); o.castShadow = true; o.receiveShadow = true; return o;
}

const Inner: React.FC<{ place: Place }> = ({ place }) => {
  const F = useCurrentFrame();
  const { camera, scene, gl, invalidate } = useThree(), cam = camera as THREE.PerspectiveCamera;
  const S = useMemo(() => mount(place, scene, gl), [place, scene, gl]);
  const shot = shotAt(F), c = shot.cam(F), w = shot.world?.(F) ?? {};
  const fwd = new THREE.Vector3(...c.target).sub(new THREE.Vector3(...c.pos)).normalize();
  cam.position.set(...c.pos); cam.up.set(0, 1, 0).applyAxisAngle(fwd, THREE.MathUtils.degToRad(c.roll ?? 0)); cam.lookAt(...c.target);
  cam.fov = c.fov; cam.near = 0.03; cam.far = 2500; cam.updateProjectionMatrix(); cam.updateMatrixWorld();
  S.update(F, cam, w);
  const actors = shot.actors(F), props = shot.props?.(F) ?? [], site = S.site(w);
  useLayoutEffect(() => {
    const made: THREE.Object3D[] = [], chars: THREE.Object3D[] = [];
    for (const a of actors) {
      const g = new THREE.Group(); g.position.set(0, a.y, 0); g.scale.setScalar(D_SCALE);
      const cd = cam.position.clone().sub(g.position).multiplyScalar(1 / D_SCALE);
      const env: Env = { cam: [cd.x, cd.y, cd.z], light: S.sun, shadow: S.shadow, shadowStrength: 0.45 };
      const ch = buildCharacter(a.pose, a.style, env); g.add(ch); applySiteLight(g, site); scene.add(g); made.push(g); chars.push(ch);
    }
    for (const p of props) { const o = propMesh(p); scene.add(o); made.push(o); }
    invalidate();
    return () => { made.forEach((o) => scene.remove(o)); chars.forEach((ch) => disposeCharacter(ch));
      made.filter((o) => !o.children.some((k) => chars.includes(k))).forEach((o) => o.traverse((x) => (x as THREE.Mesh).geometry?.dispose())); };
  });
  return null;
};

/** the canvas of the current place (a new one when the place changes: each set has its own light, sky and fog) */
const Stage: React.FC = () => {
  const F = useCurrentFrame(), place = shotAt(F).place;
  const bg = place === "B" ? "#2a2433" : place === "D" ? "#25303a" : place === "S" ? "#0a2036" : "#d7e4f2";
  return (
    <AbsoluteFill style={{ backgroundColor: bg, filter: (shotAt(F).world?.(F).blur ?? 0) > 0.05 ? `blur(${shotAt(F).world?.(F).blur}px)` : undefined }}>
      <ThreeCanvas key={place} width={WIDTH} height={HEIGHT} shadows gl={{ antialias: true, stencil: false, powerPreference: "high-performance" }} camera={{ fov: 45, near: 0.03, far: 2500 }}>
        <Inner place={place} />
      </ThreeCanvas>
    </AbsoluteFill>
  );
};

/** the 2D cards and the red pulse, driven by the shot's world */
const Overlays: React.FC = () => { const F = useCurrentFrame(), w = shotAt(F).world?.(F) ?? {};
  return <><Night k={w.night ?? 0} /><Alarm k={w.alarm ?? 0} /><Beep on={!!w.beep} /><Stamp s={w.stamp} /><Label on={w.card === "label"} f0={w.labelAt?.[0]} f1={w.labelAt?.[1]} /><Explain /><Explain2 /><Explain3 /><Explain4 /><Subscribe k={w.sub ?? 0} /></>; };

/** the title of the video, frosty, over scene 5 */
const Title: React.FC = () => {
  const F = useCurrentFrame(), k = shotAt(F).world?.(F).title ?? 0;
  if (k <= 0) return null;
  return (
    <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", pointerEvents: "none", background: `rgba(14,24,56,${0.35 * k})` }}>
      <div style={{ opacity: k, transform: `scale(${0.92 + 0.08 * k})`, textAlign: "center", fontFamily: "Arial Black, Arial, sans-serif", fontWeight: 900, fontSize: 96, lineHeight: 1.08, color: "#ffffff",
        WebkitTextStroke: "12px #10213f", paintOrder: "stroke", textShadow: "0 0 30px rgba(160,210,255,0.9)", maxWidth: 1500 }}>
        ET SI TU NE SENTAIS<br />JAMAIS LE <span style={{ color: "#9fe0ff" }}>FROID</span> ?
      </div>
    </AbsoluteFill>
  );
};

/** word-by-word captions in French (≤ 3 words, the current word in yellow), low in the 16:9 frame */
const Captions: React.FC = () => {
  const F = useCurrentFrame(), c = CHUNKS.find((k) => F >= k.words[0].f0 - 1 && F < k.words[k.words.length - 1].f1 + 4);
  if (!c || (shotAt(F).world?.(F).title ?? 0) > 0.3) return null;
  return (
    <AbsoluteFill style={{ justifyContent: "flex-end", alignItems: "center", paddingBottom: 95, pointerEvents: "none" }}>
      <div style={{ maxWidth: 1500, textAlign: "center", fontFamily: "Arial Black, Arial, sans-serif", fontSize: 66, lineHeight: 1.12, fontWeight: 900, textTransform: "uppercase" }}>
        {c.words.map((wd, i) => { const on = F >= wd.f0 && F < wd.f1 + 2, shown = F >= wd.f0 - 1;
          return <span key={i} style={{ color: on ? "#ffd23a" : "#ffffff", opacity: shown ? 1 : 0, WebkitTextStroke: "10px #10121e", paintOrder: "stroke", margin: "0 14px",
            display: "inline-block", transform: `scale(${on ? 1.08 : 1})` }}>{wd.t}</span>; })}
      </div>
    </AbsoluteFill>
  );
};

export const Film: React.FC<{ captions?: boolean }> = ({ captions = false }) => (
  <AbsoluteFill style={{ backgroundColor: "#d7e4f2" }}>
    <Stage />
    <AbsoluteFill style={{ background: "radial-gradient(ellipse 85% 75% at 50% 48%, rgba(0,0,0,0) 64%, rgba(8,12,40,0.25) 100%)", pointerEvents: "none" }} />
    <Overlays />
    <Title />
    {captions && <Captions />}
  </AbsoluteFill>
);
