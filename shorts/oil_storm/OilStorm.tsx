// Oil storm · THE FILM composition: the approved storm set, the approved cast, the cut list of film.ts, French word-by-word captions.
// Order inside every frame (as in the example): the ship floats → the shot's camera rides on it → light, sea, weather → props → characters.
import React, { useEffect, useLayoutEffect, useMemo, useState } from "react";
import { AbsoluteFill, continueRender, delayRender, useCurrentFrame } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import { buildCharacter, disposeCharacter, type Env } from "../../kit/character/build";
import { mountWorld } from "./world";
import { WIDTH, HEIGHT, OIL_CAN, D_SCALE } from "./layout";
import { shotAt, actsAt, canAt, pipeAt, sprayAt, MARK, CHUNKS } from "./film";
import { oilCan, oilStream, pipe, sprayBurst, ropeCoil } from "./storm";

const Inner: React.FC = () => {
  const F = useCurrentFrame();
  const { camera, scene, gl, advance, invalidate } = useThree(), cam = camera as THREE.PerspectiveCamera;
  const W = useMemo(() => mountWorld(scene, gl, { storm: true, deckCan: false }), [scene, gl]);
  // film props, all hanging from the deck (deck-local metres)
  const P = useMemo(() => {
    const C = W.ship.deck, can = oilCan(), stream = oilStream(), pp = pipe(), coil = ropeCoil();
    const wall = sprayBurst(26, 1.6, new THREE.Vector3(-1.2, 2.2, -3.2), 2.4, 3), splash = sprayBurst(10, 0.35, new THREE.Vector3(0, 0.9, 0), 0.9, 7);
    wall.position.set(0.6, 0.6, 2.5); [can, stream, pp, coil, wall, splash].forEach((o) => C.add(o));
    return { can, stream, pp, coil, wall, splash };
  }, [W]);
  const [handle] = useState(() => delayRender("skies and textures"));
  useEffect(() => { (async () => { try { await W.load(); } catch (e) { console.error(e); }
    advance(performance.now()); requestAnimationFrame(() => { advance(performance.now()); continueRender(handle); }); })(); }, [W, handle, advance]);

  W.float(F);
  const shot = shotAt(F), s = shot.cam(F), M = W.ship.deck.matrixWorld;
  const cp = new THREE.Vector3(...s.pos).applyMatrix4(M), tp = new THREE.Vector3(...s.target).applyMatrix4(M);
  const fwd = tp.clone().sub(cp).normalize(), up = new THREE.Vector3(0, 1, 0).applyAxisAngle(fwd, THREE.MathUtils.degToRad(s.roll));
  cam.position.copy(cp); cam.up.copy(up); cam.lookAt(tp); cam.fov = s.fov; cam.near = 0.03; cam.far = 2500; cam.updateProjectionMatrix(); cam.updateMatrixWorld();
  const e = W.update(F, cam, { a: "storm" });

  const acts = actsAt(F, s, shot.cast);
  // props: the can in the cook's right hand (its body under the grip), the oil thread from the spout to the sea
  const cook = acts.find((a) => a.id === "cook"), hand = cook ? cook.pose.handR.map((v) => v * D_SCALE) as [number, number, number] : null;
  const cs = canAt(F, hand);
  P.can.visible = !!cs; P.stream.visible = false;
  if (cs) {
    const q = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), cs.yaw).multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 0, 1), -cs.tilt));
    P.can.quaternion.copy(q); P.can.position.set(...cs.at).sub(new THREE.Vector3(0, OIL_CAN.height * 0.55, 0).applyQuaternion(q));
    if (cs.pour > 0) { P.can.updateMatrix(); const tip = new THREE.Vector3(0.15, 0.308, 0).applyMatrix4(P.can.matrix);
      P.stream.visible = true; P.stream.span(tip, new THREE.Vector3(tip.x + 0.05, -1.35, tip.z + 0.35)); }
  }
  const sa = acts.find((a) => a.id === "sailorA");
  P.coil.visible = !!sa && F >= 248 && F < 302; if (sa && P.coil.visible) P.coil.position.set(...(sa.pose.handR.map((v) => v * D_SCALE) as [number, number, number]));
  const pi = pipeAt(F); P.pp.visible = !!pi && shot.id === "5b";
  if (pi) { P.pp.position.set(...pi.at); P.pp.rotation.set(pi.rot, pi.rot * 0.6, 0); P.splash.position.set(pi.at[0], -1.25 + W.sea.height(0, 0, 3 + F / 30) * 0, pi.at[2]); }
  P.splash.set(pi && pi.splash >= 0 ? pi.splash : -1); if (pi && pi.splash >= 0) P.pp.visible = false;
  P.wall.set(sprayAt(F));

  const camD = W.chars.worldToLocal(cam.position.clone()), qInv = W.chars.getWorldQuaternion(new THREE.Quaternion()).invert();
  const keyD = new THREE.Vector3(...e.character.key.dir).applyQuaternion(qInv);
  const env: Env = { cam: [camD.x, camD.y, camD.z], light: [keyD.x, keyD.y, keyD.z], shadow: e.character.shadow, shadowStrength: e.character.shadowStrength, shadowLength: e.character.shadowLength };
  useLayoutEffect(() => {
    const gs = acts.map((a) => buildCharacter(a.pose, a.style, env));
    gs.forEach((g) => W.chars.add(g)); W.siteLight(W.chars, e); invalidate();
    return () => gs.forEach((g) => { W.chars.remove(g); disposeCharacter(g); });
  });
  return null;
};
void MARK;

/** word-by-word captions in French: the chunk being said (≤ 3 words), the current word in yellow */
const Captions: React.FC = () => {
  const F = useCurrentFrame(), c = CHUNKS.find((k) => F >= k.words[0].f0 - 1 && F < k.words[k.words.length - 1].f1 + 4);
  if (!c) return null;
  return (
    <AbsoluteFill style={{ justifyContent: "flex-end", alignItems: "center", paddingBottom: 500, pointerEvents: "none" }}>
      <div style={{ maxWidth: 940, textAlign: "center", fontFamily: "Arial Black, Arial, sans-serif", fontSize: 78, lineHeight: 1.12, fontWeight: 900, textTransform: "uppercase" }}>
        {c.words.map((w, i) => { const on = F >= w.f0 && F < w.f1 + 2, shown = F >= w.f0 - 1;
          return <span key={i} style={{ color: on ? "#ffd23a" : "#ffffff", opacity: shown ? 1 : 0, WebkitTextStroke: "11px #10121e", paintOrder: "stroke", margin: "0 18px",
            display: "inline-block", transform: `scale(${on ? 1.08 : 1})` }}>{w.t}</span>; })}
      </div>
    </AbsoluteFill>
  );
};

export const OilStorm: React.FC<{ captions?: boolean }> = ({ captions = true }) => (
  <AbsoluteFill style={{ backgroundColor: "#1d2e66" }}>
    <ThreeCanvas width={WIDTH} height={HEIGHT} shadows gl={{ antialias: true, stencil: false, powerPreference: "high-performance" }} camera={{ fov: 80, near: 0.03, far: 2500 }}>
      <Inner />
    </ThreeCanvas>
    <AbsoluteFill style={{ background: "radial-gradient(ellipse 80% 70% at 50% 48%, rgba(0,0,0,0) 62%, rgba(8,12,40,0.3) 100%)", pointerEvents: "none" }} />
    {captions && <Captions />}
  </AbsoluteFill>
);
