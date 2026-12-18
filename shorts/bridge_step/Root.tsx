// Le petit tambour qui fit casser le pas · the compositions Remotion can see (9:16).
import React from "react";
import { Composition } from "remotion";
import { Decor, DECOR_VIEWS } from "./Decor";
import { CastSheet, CAST_VIEWS } from "./CastSheet";
import { FPS, WIDTH, HEIGHT } from "./layout";

export const Root: React.FC = () => (
  <>
    {/* the set alone, one view per frame */}
    <Composition id="DecorPont" component={Decor} durationInFrames={DECOR_VIEWS.length} fps={FPS} width={WIDTH} height={HEIGHT} />
    {/* the cast lined up at the bridge entrance (frame 0 front, frame 1 three-quarter) */}
    <Composition id="Cast" component={CastSheet} durationInFrames={CAST_VIEWS.length} fps={FPS} width={WIDTH} height={HEIGHT} />
  </>
);
