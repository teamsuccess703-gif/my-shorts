// Le petit tambour · THE CAST lined up on the cliff top at the entrance of the bridge. Frame 0 = front, frame 1 = three-quarter view.
import React, { useLayoutEffect, useMemo } from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import { buildCharacter, disposeCharacter, type Env } from "../../kit/character/build";
import { applySiteLight } from "../../kit/character/paint";
import { local, type V3 } from "../../kit/character/skeleton";
import { stance, towards } from "../et_si/acting";
import { mountBridge } from "./bridge";
import { WIDTH, HEIGHT, BRIDGE, STILL, D_SCALE, m2D } from "./layout";
import { CAST } from "./cast";
import { makeDrum, makeStick } from "./props";

type View = { pos: V3; target: V3; fov: number };
const XC = -BRIDGE.half - 5.7, Z0 = -5;   // the line stands on the grass beside the path, the bridge off to the right (nothing between it and the camera)
export const CAST_VIEWS: View[] = [
  { pos: [XC, 1.25, Z0 + 7.2], target: [XC, 0.85, Z0], fov: 38 },
  { pos: [XC + 4.4, 1.7, Z0 + 5.2], target: [XC + 0.2, 0.85, Z0], fov: 42 },
];
/** where each one stands along the line (x offset from XC, m), in the CAST order: soldier, captain, drummer, soldier, soldier */
const SPOTS = [-2.3, -1.15, 0, 1.1, 2.25];
const SUN = new THREE.Vector3(-0.5, 0.7, 0.5).normalize();

const Inner: React.FC = () => {
  const F = useCurrentFrame();
  const { camera, scene, gl, invalidate } = useThree(), cam = camera as THREE.PerspectiveCamera;
  const B = useMemo(() => mountBridge(scene, gl), [scene, gl]);
  const chars = useMemo(() => { const g = new THREE.Group(); g.scale.setScalar(D_SCALE); g.position.set(0, 0.0, 0); scene.add(g); return g; }, [scene]);
  const v = CAST_VIEWS[Math.min(CAST_VIEWS.length - 1, Math.max(0, Math.floor(F)))];
  cam.position.set(...v.pos); cam.lookAt(...v.target); cam.fov = v.fov; cam.near = 0.05; cam.far = 2500; cam.updateProjectionMatrix(); cam.updateMatrixWorld();
  B.update(F, cam, STILL);

  const camD = chars.worldToLocal(cam.position.clone());
  const env: Env = { cam: [camD.x, camD.y, camD.z], light: [SUN.x, SUN.y, SUN.z], shadow: "#6f7fa8", shadowStrength: 0.45 };
  useLayoutEffect(() => {
    const extra: THREE.Object3D[] = [];
    const gs = CAST.map((m, i) => {
      const at: [number, number] = [m2D(XC + SPOTS[i]), m2D(Z0)], turn = towards(at, [m2D(v.pos[0]), m2D(v.pos[2])]), drummer = m.id === "drummer";
      const c: V3 = [at[0], 1.21, at[1]];
      const pose = stance({ at, turn, weight: i % 2 ? 1 : -1, open: 0.08, lean: [0, 0], head: { turn: turn + (m.id === "captain" ? -0.15 : 0), tilt: m.id === "captain" ? -0.08 : 0.02, dy: 0 },
        handR: drummer ? [0.22, 0.12, 0.5] : [0.5, 0.04, 0.1], handL: drummer ? [-0.22, 0.12, 0.5] : [-0.5, 0.04, 0.1], face: { ...m.face, blink: 0 } });
      if (drummer) {   // the drum hangs in front of the hips, the two sticks rest on its skin (positions scaled from the feet like the character)
        const s = m.style.size ?? 1, sc = (p: V3) => new THREE.Vector3(at[0] + (p[0] - at[0]) * s, p[1] * s, at[1] + (p[2] - at[1]) * s);
        const drum = makeDrum(); drum.position.copy(sc(local(c, turn, 0, -0.3, 0.62))); drum.rotation.set(0.25 * Math.cos(turn), 0, -0.25 * Math.sin(turn)); drum.scale.setScalar(s); chars.add(drum); extra.push(drum);
        [1, -1].forEach((k) => { const st = makeStick(sc(local(c, turn, 0.22 * k, 0.12, 0.5)), sc(local(c, turn, 0.1 * k, 0.05, 0.85))); chars.add(st); extra.push(st); });
      }
      return buildCharacter(pose, m.style, env);
    });
    gs.forEach((g) => chars.add(g)); applySiteLight(chars, { color: "#fff4e4", ambient: "#d4e2f4" }); invalidate();
    return () => { gs.forEach((g) => { chars.remove(g); disposeCharacter(g); }); extra.forEach((o) => chars.remove(o)); };
  });
  return null;
};

export const CastSheet: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: "#cfe3f4" }}>
    <ThreeCanvas width={WIDTH} height={HEIGHT} shadows gl={{ antialias: true, stencil: false, powerPreference: "high-performance" }} camera={{ fov: 40, near: 0.05, far: 2500 }}>
      <Inner />
    </ThreeCanvas>
  </AbsoluteFill>
);
