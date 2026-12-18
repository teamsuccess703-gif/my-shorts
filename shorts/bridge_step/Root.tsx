// Le petit tambour qui fit casser le pas · the compositions Remotion can see (9:16).
import React from "react";
import { Composition } from "remotion";
import { Decor, DECOR_VIEWS } from "./Decor";
import { CastSheet, CAST_VIEWS } from "./CastSheet";
import { Film } from "./BridgeFilm";
import { ANIMATED_UNTIL } from "./film";
import { FPS, WIDTH, HEIGHT } from "./layout";

export const Root: React.FC = () => (
  <>
    {/* THE FILM (what is animated so far: ANIMATED_UNTIL frames) */}
    <Composition id="Pont" component={Film} durationInFrames={ANIMATED_UNTIL} fps={FPS} width={WIDTH} height={HEIGHT} />
    {/* the set alone, one view per frame */}
    <Composition id="DecorPont" component={Decor} durationInFrames={DECOR_VIEWS.length} fps={FPS} width={WIDTH} height={HEIGHT} />
    {/* the cast lined up at the bridge entrance (frame 0 front, frame 1 three-quarter) */}
    <Composition id="Cast" component={CastSheet} durationInFrames={CAST_VIEWS.length} fps={FPS} width={WIDTH} height={HEIGHT} />
  </>
);
