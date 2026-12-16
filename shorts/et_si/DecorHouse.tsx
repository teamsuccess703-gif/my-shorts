// Et si · SET B alone (the house, cut-away) with Glaçon the dog. Frame n = view n (wide, living room, bedroom, kitchen).
import React, { useMemo } from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import { mountHouse } from "./house";
import { makeDog } from "./dog";
import { WIDTH, HEIGHT } from "./layout";

type V3 = [number, number, number];
export const HOUSE_VIEWS: { pos: V3; target: V3; fov: number }[] = [
  { pos: [-0.5, 2.1, 15], target: [-0.5, 1.3, 1.5], fov: 42 },
  { pos: [-0.6, 1.5, 6.8], target: [-0.6, 1.0, 1.2], fov: 50 },
  { pos: [5.4, 1.5, 6.0], target: [5.6, 1.0, 0.8], fov: 50 },
  { pos: [-6.8, 1.5, 6.0], target: [-6.8, 1.0, 1.0], fov: 50 },
];

const Inner: React.FC = () => {
  const F = useCurrentFrame();
  const { camera, scene, gl } = useThree(), cam = camera as THREE.PerspectiveCamera;
  const H = useMemo(() => mountHouse(scene, gl), [scene, gl]);
  const dog = useMemo(() => { const d = makeDog(); d.g.position.set(0.5, 0.03, 2.7); d.g.rotation.y = -0.3; scene.add(d.g); return d; }, [scene]);
  dog.pose({ look: 0.35, wag: 1.2 });
  const v = HOUSE_VIEWS[Math.min(HOUSE_VIEWS.length - 1, Math.max(0, Math.floor(F)))];
  cam.position.set(...v.pos); cam.lookAt(...v.target); cam.fov = v.fov; cam.near = 0.05; cam.far = 200; cam.updateProjectionMatrix(); cam.updateMatrixWorld();
  H.update(F, cam);
  return null;
};

export const DecorHouse: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: "#2a2433" }}>
    <ThreeCanvas width={WIDTH} height={HEIGHT} shadows gl={{ antialias: true, stencil: false, powerPreference: "high-performance" }} camera={{ fov: 50, near: 0.05, far: 200 }}>
      <Inner />
    </ThreeCanvas>
  </AbsoluteFill>
);
