import React from "react";
import {
  AbsoluteFill,
  Audio,
  Img,
  OffthreadVideo,
  Sequence,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import data from "./scenes.json";

type SceneItem = (typeof data.scenes)[number];

const FALLBACK_BG: Record<string, string> = {
  "assets/bg-vice-day.png": "linear-gradient(180deg, #ff7eb3 0%, #7afcff 55%, #ffe699 100%)",
  "assets/bg-neon-night.png": "linear-gradient(180deg, #120428 0%, #3b0764 55%, #0ea5e9 100%)",
  "assets/bg-sunset.png": "linear-gradient(180deg, #ff512f 0%, #dd2476 55%, #1e1b4b 100%)",
};

const FallbackCharacter: React.FC<{ side: "left" | "right"; mood: string; bounceY: number }> = ({
  side,
  mood,
  bounceY,
}) => {
  const isLeft = side === "left";
  return (
    <div
      style={{
        width: 240,
        height: 360,
        borderRadius: 36,
        backgroundColor: isLeft ? "#ffe600" : "#22e5ff",
        border: "6px solid #0b0d14",
        boxShadow: "0 10px 0 #0b0d14",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        gap: 16,
        transform: `translateY(${bounceY}px)`,
        fontFamily: "Impact, Arial Black, sans-serif",
        color: "#0b0d14",
      }}
    >
      <div style={{ fontSize: 64 }}>{isLeft ? "😎" : "🤯"}</div>
      <div style={{ fontSize: 28, textTransform: "uppercase" }}>{mood}</div>
    </div>
  );
};

const SceneView: React.FC<{ scene: SceneItem }> = ({ scene }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const [bgBroken, setBgBroken] = React.useState(false);
  const [vidBroken, setVidBroken] = React.useState(false);
  const [leftBroken, setLeftBroken] = React.useState(false);
  const [rightBroken, setRightBroken] = React.useState(false);

  const pop = spring({
    frame,
    fps,
    config: { damping: 14, stiffness: 180 },
  });

  const bounceY = Math.sin((frame / fps) * Math.PI * 5) * 6;
  const fadeOut = interpolate(
    frame,
    [scene.durationInFrames - 6, scene.durationInFrames],
    [1, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );

  const fallbackBgStyle =
    FALLBACK_BG[scene.bgSrc] ??
    "linear-gradient(180deg, #1e1b4b 0%, #db2777 60%, #fbbf24 100%)";

  return (
    <AbsoluteFill style={{ opacity: fadeOut, overflow: "hidden" }}>
      {/* Capa 1: Fondo base con fallback */}
      {!bgBroken ? (
        <Img
          src={staticFile(scene.bgSrc)}
          onError={() => setBgBroken(true)}
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
            transform: `scale(${1.03 + Math.sin(frame * 0.04) * 0.015})`,
          }}
        />
      ) : (
        <div
          style={{
            width: "100%",
            height: "100%",
            background: fallbackBgStyle,
            transform: `scale(${1.03 + Math.sin(frame * 0.04) * 0.015})`,
          }}
        />
      )}

      {/* Capa 3: Cartel y recuadro superior */}
      <div
        style={{
          position: "absolute",
          top: 150,
          left: 70,
          right: 70,
          transform: `scale(${pop})`,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 18,
        }}
      >
        <div
          style={{
            backgroundColor: "#ff2a85",
            color: "#ffffff",
            border: "5px solid #0b0d14",
            boxShadow: "0 8px 0 #0b0d14",
            padding: "12px 28px",
            borderRadius: 16,
            fontFamily: "Impact, Arial Black, sans-serif",
            fontSize: 48,
            letterSpacing: 1,
            textAlign: "center",
          }}
        >
          {scene.headline}
        </div>

        {scene.gameplaySrc && (
          <div
            style={{
              width: "100%",
              height: 540,
              borderRadius: 24,
              border: "6px solid #22e5ff",
              boxShadow: "0 12px 0 #0b0d14",
              overflow: "hidden",
              position: "relative",
              backgroundColor: "#0b0d14",
            }}
          >
            {!vidBroken ? (
              <OffthreadVideo
                src={staticFile(scene.gameplaySrc)}
                muted
                onError={() => setVidBroken(true)}
                style={{ width: "100%", height: "100%", objectFit: "cover" }}
              />
            ) : (
              <div
                style={{
                  width: "100%",
                  height: "100%",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  color: "#ffffff",
                  fontFamily: "Impact, Arial Black, sans-serif",
                  fontSize: 38,
                  background: "linear-gradient(135deg, #0f172a 0%, #312e81 100%)",
                }}
              >
                {scene.badgeBottom} · PREVIEW
              </div>
            )}

            <div
              style={{
                position: "absolute",
                top: 14,
                left: 14,
                backgroundColor: "rgba(11,13,20,0.85)",
                color: "#22e5ff",
                padding: "6px 14px",
                borderRadius: 10,
                fontFamily: "Arial Black, sans-serif",
                fontSize: 22,
              }}
            >
              {scene.badgeTop}
            </div>
            <div
              style={{
                position: "absolute",
                bottom: 14,
                right: 14,
                backgroundColor: "#ffe600",
                color: "#0b0d14",
                padding: "6px 14px",
                borderRadius: 10,
                fontFamily: "Arial Black, sans-serif",
                fontSize: 22,
              }}
            >
              {scene.badgeBottom}
            </div>
          </div>
        )}
      </div>

      {/* Capa 2: Dos personajes con fallback */}
      <div
        style={{
          position: "absolute",
          bottom: 240,
          left: 0,
          right: 0,
          height: 520,
          display: "flex",
          justifyContent: "space-around",
          alignItems: "flex-end",
          padding: "0 40px",
        }}
      >
        {!leftBroken ? (
          <Img
            src={staticFile(`assets/char-left-${scene.mood}.png`)}
            onError={() => setLeftBroken(true)}
            style={{
              height: 460,
              objectFit: "contain",
              transform: `translateY(${bounceY}px)`,
            }}
          />
        ) : (
          <FallbackCharacter side="left" mood={scene.mood} bounceY={bounceY} />
        )}

        {!rightBroken ? (
          <Img
            src={staticFile(`assets/char-right-${scene.mood}.png`)}
            onError={() => setRightBroken(true)}
            style={{
              height: 460,
              objectFit: "contain",
              transform: `translateY(${-bounceY}px)`,
            }}
          />
        ) : (
          <FallbackCharacter side="right" mood={scene.mood} bounceY={-bounceY} />
        )}
      </div>

      {/* Capa 4: Subtítulo y CTA */}
      <div
        style={{
          position: "absolute",
          bottom: 110,
          left: 40,
          right: 40,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 16,
        }}
      >
        <div
          style={{
            color: "#ffe600",
            fontFamily: "Impact, Arial Black, sans-serif",
            fontSize: 44,
            lineHeight: 1.1,
            textAlign: "center",
            textShadow:
              "-3px -3px 0 #000, 3px -3px 0 #000, -3px 3px 0 #000, 3px 3px 0 #000, 0 6px 0 #000",
          }}
        >
          {scene.caption}
        </div>

        {scene.pillText && (
          <div
            style={{
              backgroundColor: scene.id === "cta_cpa" ? "#00e676" : "#22e5ff",
              color: "#0b0d14",
              border: "4px solid #0b0d14",
              boxShadow: "0 6px 0 #0b0d14",
              borderRadius: 999,
              padding: "12px 30px",
              fontFamily: "Arial Black, sans-serif",
              fontSize: 30,
              textAlign: "center",
              transform: `scale(${0.96 + Math.sin(frame * 0.25) * 0.04})`,
            }}
          >
            {scene.pillText}
          </div>
        )}
      </div>
    </AbsoluteFill>
  );
};

export const Gta6CpaShortEn: React.FC<{ enableAudio?: boolean }> = ({
  enableAudio = true,
}) => {
  return (
    <AbsoluteFill style={{ backgroundColor: "#0b0d14" }}>
      {enableAudio && data.audioSrc ? <Audio src={staticFile(data.audioSrc)} /> : null}
      {data.scenes.map((scene) => (
        <Sequence
          key={scene.id}
          from={scene.fromFrame}
          durationInFrames={scene.durationInFrames}
        >
          <SceneView scene={scene} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
