// Et si tu ne sentais jamais le froid ? · the compositions Remotion can see (16:9).
import React from "react";
import { Composition } from "remotion";
import { Decor, DECOR_VIEWS } from "./Decor";
import { FPS, WIDTH, HEIGHT } from "./layout";

export const Root: React.FC = () => (
  <>
    {/* stop 3: set A (village + frozen lake) alone, one view per frame */}
    <Composition id="DecorA" component={Decor} durationInFrames={DECOR_VIEWS.length} fps={FPS} width={WIDTH} height={HEIGHT} />
  </>
);
