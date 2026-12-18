// Le petit tambour · THE FILM renderer: one set (the bridge), the shot list of film.ts drives the camera, the bridge's wave, the actors and the props.
import React, { useLayoutEffect, useMemo } from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import { buildCharacter, disposeCharacter, type Env } from "../../kit/character/build";
import { applySiteLight } from "../../kit/character/paint";
import { mountBridge } from "./bridge";
import { makeDrum, makeStick } from "./props";
import { WIDTH, HEIGHT, D_SCALE, STILL } from "./layout";
import { shotAt, type Prop } from "./film";
import { Mechanism, Question } from "./Mechanism";

const SUN: [number, number, number] = (() => { const v = new THREE.Vector3(-0.5, 0.7, 0.5).normalize(); return [v.x, v.y, v.z]; })();
const puffMat = new THREE.MeshBasicMaterial({ color: "#f3e7cf", transparent: true, opacity: 0.8, depthWrite: false });

function propMesh(p: Prop): THREE.Object3D {
  if (p.kind === "drum") { const d = makeDrum(); d.position.set(...p.at); d.rotation.set(0, p.turn, 0); d.rotateX(0.25); d.scale.setScalar(p.s); return d; }
  if (p.kind === "stick") { const g = makeStick(new THREE.Vector3(...p.from), new THREE.Vector3(...p.to)); g.scale.setScalar(1); return g; }
  const g = new THREE.Group(), r = 0.025 + 0.06 * p.s, m = puffMat.clone(); m.opacity = 0.75 * (1 - p.s);
  for (let i = 0; i < 3; i++) { const b = new THREE.Mesh(new THREE.SphereGeometry(r * (0.7 + 0.2 * i), 10, 8), m); b.position.set((i - 1) * r * 0.9, r * 0.4, (i % 2) * r * 0.5); g.add(b); }
  g.position.set(...p.at); return g;
}

const Inner: React.FC = () => {
  const F = useCurrentFrame();
  const { camera, scene, gl, invalidate } = useThree(), cam = camera as THREE.PerspectiveCamera;
  const B = useMemo(() => mountBridge(scene, gl), [scene, gl]);
  const shot = shotAt(F), c = shot.cam(F), w = shot.world?.(F) ?? {};
  const fwd = new THREE.Vector3(...c.target).sub(new THREE.Vector3(...c.pos)).normalize();
  cam.position.set(...c.pos); cam.up.set(0, 1, 0).applyAxisAngle(fwd, THREE.MathUtils.degToRad(c.roll ?? 0)); cam.lookAt(...c.target);
  cam.fov = c.fov; cam.near = 0.03; cam.far = 2500; cam.updateProjectionMatrix(); cam.updateMatrixWorld();
  B.update(F, cam, w.wave ?? STILL);
  const actors = shot.actors(F), props = shot.props?.(F, actors) ?? [];
  useLayoutEffect(() => {
    const made: THREE.Object3D[] = [], chars: THREE.Object3D[] = [];
    for (const a of actors) {
      const g = new THREE.Group(); g.position.set(0, a.y, 0); g.scale.setScalar(D_SCALE);
      const cd = cam.position.clone().sub(g.position).multiplyScalar(1 / D_SCALE);
      const env: Env = { cam: [cd.x, cd.y, cd.z], light: SUN, shadow: "#6f7fa8", shadowStrength: 0.45 };
      const ch = buildCharacter(a.pose, a.style, env); g.add(ch); applySiteLight(g, { color: "#fff4e4", ambient: "#d4e2f4" }); scene.add(g); made.push(g); chars.push(ch);
    }
    for (const p of props) { const o = propMesh(p); scene.add(o); made.push(o); }
    invalidate();
    return () => { made.forEach((o) => scene.remove(o)); chars.forEach((ch) => disposeCharacter(ch)); };
  });
  return null;
};

export const Film: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: "#cfe3f4" }}>
    <ThreeCanvas width={WIDTH} height={HEIGHT} shadows gl={{ antialias: true, stencil: false, powerPreference: "high-performance" }} camera={{ fov: 45, near: 0.03, far: 2500 }}>
      <Inner />
    </ThreeCanvas>
    <Question />
    <Mechanism />
  </AbsoluteFill>
);
