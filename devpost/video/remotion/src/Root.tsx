import React from "react";
import { Composition } from "remotion";
import { Film } from "./Film";
import tl from "./timeline.json";
export const Root: React.FC = () => (
  <>
    <Composition id="Fieldsight" component={Film} durationInFrames={Math.round(tl.total * tl.fps)} fps={tl.fps} width={1920} height={1080} />
    <Composition id="Thumb" component={Thumb} durationInFrames={1} fps={30} width={1280} height={720} />
  </>
);
import { Thumb } from "./Film";
