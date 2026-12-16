// Et si · SET C (ski slope + chairlift) and SET D (hospital room) alone, for approval. Frame n = view n.
import React, { useMemo } from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import { mountSki, chairAt, skiGround, cableY, LIFT, SEAT_DROP } from "./ski";
import { mountHospital } from "./hospital";
import { WIDTH, HEIGHT } from "./layout";

type V3 = [number, number, number];
type View = { pos: V3; target: V3; fov: number };
/** the views are shown 25 s into the lift's run, so the hero chair (line up, n° 0) is out on the slope */
const T0 = Math.round((50 / LIFT.speed) * 30);   // the hero chair mid-span between two pylons
const hero = chairAt(1, LIFT.speed * (T0 / 30));
export const SKI_VIEWS: View[] = [
  { pos: [-42, 20, 16], target: [0, 24, -50], fov: 55 },
  { pos: [hero.x - 2.6, hero.y - SEAT_DROP + 1.3, hero.z - 4.4], target: [hero.x, hero.y - SEAT_DROP + 0.3, hero.z], fov: 50 },
  { pos: [-8, skiGround(-8, -72) + 7, -72], target: [12, skiGround(12, -100) + 3, -100], fov: 55 },
  { pos: [6, skiGround(6, -30) + 1.6, -30], target: [2.2, cableY(-48) - 1, -48], fov: 60 },
];
export const HOSP_VIEWS: View[] = [
  { pos: [0, 1.7, 8.2], target: [0, 1.15, 1.5], fov: 48 },
  { pos: [1.9, 1.45, 4.0], target: [0.5, 0.8, 1.0], fov: 46 },
  { pos: [-2.0, 1.5, 4.8], target: [0.6, 1.1, 0.2], fov: 50 },
];

const setCam = (cam: THREE.PerspectiveCamera, v: View) => { cam.position.set(...v.pos); cam.lookAt(...v.target); cam.fov = v.fov; cam.near = 0.05; cam.far = 2500; cam.updateProjectionMatrix(); cam.updateMatrixWorld(); };

const SkiInner: React.FC = () => {
  const F = useCurrentFrame(); const { camera, scene, gl } = useThree(), cam = camera as THREE.PerspectiveCamera;
  const S = useMemo(() => mountSki(scene, gl), [scene, gl]);
  setCam(cam, SKI_VIEWS[Math.min(SKI_VIEWS.length - 1, Math.floor(F))]); S.setWind(0.7); S.update(T0 + F, cam, { heroBar: 1 });
  return null;
};
const HospInner: React.FC = () => {
  const F = useCurrentFrame(); const { camera, scene, gl } = useThree(), cam = camera as THREE.PerspectiveCamera;
  const H = useMemo(() => mountHospital(scene, gl), [scene, gl]);
  setCam(cam, HOSP_VIEWS[Math.min(HOSP_VIEWS.length - 1, Math.floor(F))]); H.update(F * 7, cam, 72);
  return null;
};
const Canvas: React.FC<{ bg: string; children: React.ReactNode }> = ({ bg, children }) => (
  <AbsoluteFill style={{ backgroundColor: bg }}>
    <ThreeCanvas width={WIDTH} height={HEIGHT} shadows gl={{ antialias: true, stencil: false, powerPreference: "high-performance" }} camera={{ fov: 50, near: 0.05, far: 2500 }}>{children}</ThreeCanvas>
  </AbsoluteFill>
);
export const DecorSki: React.FC = () => <Canvas bg="#d7e4f2"><SkiInner /></Canvas>;
export const DecorHospital: React.FC = () => <Canvas bg="#25303a"><HospInner /></Canvas>;
