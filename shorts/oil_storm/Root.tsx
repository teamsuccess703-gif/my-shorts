// Pirate ship example · the compositions Remotion can see. Same shot in four versions: afternoon, night, afternoon without captions, and afternoon with the skeleton drawn on top.
import React from "react";
import { Composition } from "remotion";
import { PirateShip } from "./PirateShip";
import { OilStorm } from "./OilStorm";
import { FRAMES, FPS, WIDTH, HEIGHT, STORM_FRAMES } from "./layout";

export const Root: React.FC = () => (
  <>
    {/* oil_storm · THE FILM (block by block: film.ts BLOCK1_END), with and without captions */}
    <Composition id="OilStorm" component={OilStorm} durationInFrames={STORM_FRAMES} fps={FPS} width={WIDTH} height={HEIGHT} defaultProps={{ captions: true }} />
    <Composition id="OilStormNoCaptions" component={OilStorm} durationInFrames={STORM_FRAMES} fps={FPS} width={WIDTH} height={HEIGHT} defaultProps={{ captions: false }} />
    {/* oil_storm · stop 3: the storm set alone (no characters, no captions), to approve before anything moves */}
    <Composition id="Decor" component={PirateShip} durationInFrames={STORM_FRAMES} fps={FPS} width={WIDTH} height={HEIGHT} defaultProps={{ hour: "storm" as const, skeleton: false, captions: false, decor: true }} />
    {/* oil_storm · the cast in the approved set: cook, bosun and two deckhands in a row */}
    <Composition id="Cast" component={PirateShip} durationInFrames={STORM_FRAMES} fps={FPS} width={WIDTH} height={HEIGHT} defaultProps={{ hour: "storm" as const, skeleton: false, captions: false, decor: true, lineup: true }} />
    <Composition id="PirateShip" component={PirateShip} durationInFrames={FRAMES} fps={FPS} width={WIDTH} height={HEIGHT} defaultProps={{ hour: "afternoon" as const, skeleton: false }} />
    <Composition id="PirateShipNight" component={PirateShip} durationInFrames={FRAMES} fps={FPS} width={WIDTH} height={HEIGHT} defaultProps={{ hour: "night" as const, skeleton: false }} />
    {/* the same shot without captions, to scan the render with checkers/flaw_scan.py */}
    <Composition id="PirateShipNoCaptions" component={PirateShip} durationInFrames={FRAMES} fps={FPS} width={WIDTH} height={HEIGHT} defaultProps={{ hour: "afternoon" as const, skeleton: false, captions: false }} />
    {/* debug: the solved skeleton (joints and bones) over the characters, to check feet, knees and hands */}
    <Composition id="PirateShipSkeleton" component={PirateShip} durationInFrames={FRAMES} fps={FPS} width={WIDTH} height={HEIGHT} defaultProps={{ hour: "afternoon" as const, skeleton: true }} />
  </>
);
