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
import { WIDTH, HEIGHT } from "./layout";
import { D_SCALE } from "./acting";
import { Explain, Label, Alarm } from "./Explain";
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
    return { sun: [0.6, 0.45, 0.35], shadow: "#6f82ad", update: (F, cam, w) => { S.setWind(Math.min(1, (w.snow?.wind ?? 4) / 9)); S.update(F, cam); }, site: () => ({ color: "#f6f2ea", ambient: "#c9d6ec" }) };
  }
  if (place === "D") {
    const D = mountHospital(scene, gl);
    return { sun: [0.3, 0.85, 0.55], shadow: "#6a7a84", update: (F, cam) => D.update(F, cam), site: () => ({ color: "#f8fbff", ambient: "#dfe8ee" }) };
  }
  // A (and S / E fall back to the village until they are built)
  const V = mountVillage(scene, gl), snow = makeSnow(scene);
  return { sun: [-0.55, 0.42, -0.62], shadow: "#6f82ad",
    update: (F, cam, w) => { V.update(F, cam); snow.update(F, cam, w.snow ?? { amount: 0 }); }, site: () => ({ color: "#fff3e4", ambient: "#cfdcf2" }) };
}

// ---------- props ----------
const PM = (() => { const m = { snow: flatPaint("#f7fafe", 0.8), wafer: flatPaint("#d9a35b", 0.7), vanilla: flatPaint("#fbf1d6", 0.6), plaidA: flatPaint("#d9a52e", 0.9), plaidB: flatPaint("#b33a3a", 0.9), duvet: flatPaint("#e07a2e", 0.85) }; return m; })();
function propMesh(p: Prop): THREE.Object3D {
  const s = p.s ?? 1;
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
  const bg = place === "B" ? "#2a2433" : place === "D" ? "#25303a" : "#d7e4f2";
  return (
    <AbsoluteFill style={{ backgroundColor: bg }}>
      <ThreeCanvas key={place} width={WIDTH} height={HEIGHT} shadows gl={{ antialias: true, stencil: false, powerPreference: "high-performance" }} camera={{ fov: 45, near: 0.03, far: 2500 }}>
        <Inner place={place} />
      </ThreeCanvas>
    </AbsoluteFill>
  );
};

/** the 2D cards and the red pulse, driven by the shot's world */
const Overlays: React.FC = () => { const F = useCurrentFrame(), w = shotAt(F).world?.(F) ?? {};
  return <><Alarm k={w.alarm ?? 0} /><Label on={w.card === "label"} /><Explain /></>; };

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
