// Et si · stop 4: THE CAST lined up in the village street, in front of the family house. Frame 0 = front, frame 1 = three-quarter view.
import React, { useLayoutEffect, useMemo } from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import { buildCharacter, disposeCharacter, type Env } from "../../kit/character/build";
import { applySiteLight } from "../../kit/character/paint";
import type { V3 } from "../../kit/character/skeleton";
import { mountVillage } from "./village";
import { WIDTH, HEIGHT } from "./layout";
import { CAST } from "./cast";
import { stance, towards, m2D, D_SCALE } from "./acting";

type View = { pos: V3; target: V3; fov: number };
export const CAST_VIEWS: View[] = [
  { pos: [0, 1.3, 7.8], target: [0, 0.95, 1], fov: 36 },
  { pos: [5.2, 1.7, 6.2], target: [-0.3, 0.95, 1], fov: 40 },
];
/** where each one stands (metres, street, z = 1), in the CAST order: Mamie, the mother, Hugo, Léa, Malik */
const SPOTS: [number, number][] = [[-2.5, 1.1], [-1.25, 0.9], [0, 1.0], [1.15, 1.2], [2.4, 0.9]];
const STREET_Y = 0.02;
const FACE_CAM: [number, number] = [m2D(0), m2D(7.8 - 0)];   // everyone faces the front camera (group space, D)

const SUN = new THREE.Vector3(-0.55, 0.42, -0.62).normalize();

const Inner: React.FC = () => {
  const F = useCurrentFrame();
  const { camera, scene, gl, invalidate } = useThree(), cam = camera as THREE.PerspectiveCamera;
  const V = useMemo(() => mountVillage(scene, gl), [scene, gl]);
  const chars = useMemo(() => { const g = new THREE.Group(); g.scale.setScalar(D_SCALE); g.position.set(0, STREET_Y, 0); scene.add(g); return g; }, [scene]);
  const v = CAST_VIEWS[Math.min(CAST_VIEWS.length - 1, Math.max(0, Math.floor(F)))];
  cam.position.set(...v.pos); cam.lookAt(...v.target); cam.fov = v.fov; cam.near = 0.05; cam.far = 2500; cam.updateProjectionMatrix(); cam.updateMatrixWorld();
  V.update(F, cam);

  const camD = chars.worldToLocal(cam.position.clone());
  const env: Env = { cam: [camD.x, camD.y, camD.z], light: [SUN.x, SUN.y, SUN.z], shadow: "#6f82ad", shadowStrength: 0.45 };
  useLayoutEffect(() => {
    const gs = CAST.map((m, i) => {
      const at: [number, number] = [m2D(SPOTS[i][0]), m2D(SPOTS[i][1])], turn = towards(at, FACE_CAM);
      const pose = stance({ at, turn, weight: i % 2 ? 1 : -1, open: 0.08, lean: [0, -0.02], head: { turn: turn + (i === 2 ? 0.12 : 0), tilt: 0.02, dy: 0 },
        handR: [0.5, 0.04, 0.12], handL: [-0.5, 0.04, 0.12], face: { ...m.face, blink: 0 } });
      return buildCharacter(pose, m.style, env);
    });
    gs.forEach((g) => chars.add(g)); applySiteLight(chars, { color: "#fff3e4", ambient: "#cfdcf2" }); invalidate();
    return () => gs.forEach((g) => { chars.remove(g); disposeCharacter(g); });
  });
  return null;
};

export const CastSheet: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: "#d7e4f2" }}>
    <ThreeCanvas width={WIDTH} height={HEIGHT} shadows gl={{ antialias: true, stencil: false, powerPreference: "high-performance" }} camera={{ fov: 40, near: 0.05, far: 2500 }}>
      <Inner />
    </ThreeCanvas>
  </AbsoluteFill>
);
