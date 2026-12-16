// Et si tu ne sentais jamais le froid ? · the compositions Remotion can see (16:9).
import React from "react";
import { Composition } from "remotion";
import { Decor, DECOR_VIEWS } from "./Decor";
import { CastSheet, CAST_VIEWS } from "./CastSheet";
import { DecorHouse, HOUSE_VIEWS } from "./DecorHouse";
import { DecorSki, DecorHospital, SKI_VIEWS, HOSP_VIEWS } from "./DecorCD";
import { Film } from "./EtSiFilm";
import { ANIMATED_UNTIL } from "./film";
import { FPS, WIDTH, HEIGHT } from "./layout";

export const Root: React.FC = () => (
  <>
    {/* THE FILM (what is animated so far: ANIMATED_UNTIL frames) */}
    <Composition id="EtSi" component={Film} durationInFrames={ANIMATED_UNTIL} fps={FPS} width={WIDTH} height={HEIGHT} />
    {/* stop 3: set A (village + frozen lake) alone, one view per frame */}
    <Composition id="DecorA" component={Decor} durationInFrames={DECOR_VIEWS.length} fps={FPS} width={WIDTH} height={HEIGHT} />
    {/* stop 4: the cast lined up in the street (frame 0 front, frame 1 three-quarter) */}
    <Composition id="DecorB" component={DecorHouse} durationInFrames={HOUSE_VIEWS.length} fps={FPS} width={WIDTH} height={HEIGHT} />
    <Composition id="DecorC" component={DecorSki} durationInFrames={SKI_VIEWS.length} fps={FPS} width={WIDTH} height={HEIGHT} />
    <Composition id="DecorD" component={DecorHospital} durationInFrames={HOSP_VIEWS.length} fps={FPS} width={WIDTH} height={HEIGHT} />
    <Composition id="Cast" component={CastSheet} durationInFrames={CAST_VIEWS.length} fps={FPS} width={WIDTH} height={HEIGHT} />
  </>
);
