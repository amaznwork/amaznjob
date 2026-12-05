import React from "react";
import { Composition } from "remotion";
import { Gta6CpaShortEn } from "./Gta6CpaShortEn";
import data from "./scenes.json";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="Gta6CpaShortEn"
        component={Gta6CpaShortEn}
        durationInFrames={630}
        fps={data.fps}
        width={data.width}
        height={data.height}
      />
    </>
  );
};
