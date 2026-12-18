// Le petit tambour · the set alone, no characters. Frame n = view n (views to approve the set; the last one shows the bridge rippling).
import React, { useMemo } from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import { mountBridge } from "./bridge";
import { WIDTH, HEIGHT, BRIDGE, STILL, type Wave } from "./layout";

type V3 = [number, number, number];
const H = BRIDGE.half;
/** the views: from the cliff along the bridge · the whole bridge over the gorge · on the deck · the bridge rippling like a skipping rope */
export const DECOR_VIEWS: { pos: V3; target: V3; fov: number; wave: Wave }[] = [
  { pos: [-H - 7, 2.4, 3.2], target: [0, -0.5, 0], fov: 62, wave: STILL },
  { pos: [6, -2, 46], target: [0, -6, 0], fov: 70, wave: STILL },
  { pos: [-H - 4, 1.6, 0], target: [0, -0.6, 0], fov: 62, wave: STILL },
  { pos: [6, -2, 46], target: [0, -6, 0], fov: 70, wave: { amp: 2.2, n: 3, phase: Math.PI / 2, roll: 0.12 } },
];

const Inner: React.FC = () => {
  const F = useCurrentFrame();
  const { camera, scene, gl } = useThree(), cam = camera as THREE.PerspectiveCamera;
  const B = useMemo(() => mountBridge(scene, gl), [scene, gl]);
  const v = DECOR_VIEWS[Math.min(DECOR_VIEWS.length - 1, Math.max(0, Math.floor(F)))];
  cam.position.set(...v.pos); cam.lookAt(...v.target); cam.fov = v.fov; cam.near = 0.05; cam.far = 2500; cam.updateProjectionMatrix(); cam.updateMatrixWorld();
  B.update(F, cam, v.wave);
  return null;
};

export const Decor: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: "#cfe3f4" }}>
    <ThreeCanvas width={WIDTH} height={HEIGHT} shadows gl={{ antialias: true, stencil: false, powerPreference: "high-performance" }} camera={{ fov: 60, near: 0.05, far: 2500 }}>
      <Inner />
    </ThreeCanvas>
  </AbsoluteFill>
);
