// Et si · stop 3: SET A alone (village + frozen lake), no characters. Frame n = view n (4 views to approve the set).
import React, { useMemo } from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import { mountVillage } from "./village";
import { WIDTH, HEIGHT, PONTOON } from "./layout";

type V3 = [number, number, number];
/** the 4 views: aerial over the village to the lake (scene 1) · the street and the family house · the shore with the pontoon · from the ice back to the village */
export const DECOR_VIEWS: { pos: V3; target: V3; fov: number }[] = [
  { pos: [-34, 26, -46], target: [6, 0, 14], fov: 50 },
  { pos: [-5.5, 1.35, 6.5], target: [0, 1.9, -9], fov: 55 },
  { pos: [-3, 1.6, 12.5], target: [PONTOON.x + 1, -0.2, 27], fov: 58 },
  { pos: [10, 1.2, 40], target: [0, 3, -6], fov: 55 },
];

const Inner: React.FC = () => {
  const F = useCurrentFrame();
  const { camera, scene, gl } = useThree(), cam = camera as THREE.PerspectiveCamera;
  const V = useMemo(() => mountVillage(scene, gl), [scene, gl]);
  const v = DECOR_VIEWS[Math.min(DECOR_VIEWS.length - 1, Math.max(0, Math.floor(F)))];
  cam.position.set(...v.pos); cam.lookAt(...v.target); cam.fov = v.fov; cam.near = 0.05; cam.far = 2500; cam.updateProjectionMatrix(); cam.updateMatrixWorld();
  V.update(F, cam);
  return null;
};

export const Decor: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: "#d7e4f2" }}>
    <ThreeCanvas width={WIDTH} height={HEIGHT} shadows gl={{ antialias: true, stencil: false, powerPreference: "high-performance" }} camera={{ fov: 55, near: 0.05, far: 2500 }}>
      <Inner />
    </ThreeCanvas>
  </AbsoluteFill>
);
