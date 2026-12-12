import { AbsoluteFill, Easing } from "remotion";
import { HERO, SCENES } from "../config";
import { Face } from "../lib/face";
import { Highlight, progress, Stage, useSeconds, Words } from "../lib/motion";
import { COLORS } from "../lib/theme";
import { HERO_SIZE } from "./ColdOpen";

const S = SCENES.everyName;
const FROM = SCENES.coldOpen.endScale;
/** How small the face ends up, and how far it rises to make room for the words. */
const TO = 0.66;
const LIFT = 170;

/** The same face as the camera pulls back, and the line it stands for. */
export function EveryName() {
  const t = useSeconds();
  const pull = progress(t, S.pull, Easing.inOut(Easing.cubic));
  return (
    <Stage fadeOut={S.fadeOut}>
      <Highlight y={`${540 - LIFT * pull}px`} />
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", transform: `translateY(${-LIFT * pull}px) scale(${FROM + (TO - FROM) * pull})` }}>
        <Face look={{ ...HERO, shape: "circle" }} size={HERO_SIZE} controls={{ time: SCENES.coldOpen.seconds + t, lookAt: { x: 0, y: 0 }, smile: SCENES.coldOpen.smileTo }} />
      </AbsoluteFill>
      <div style={{ position: "absolute", left: 0, right: 0, top: 700 }}>
        <Words text="Every name." at={S.first} size={112} />
        <Words text="A real face." at={S.second} size={112} color={COLORS.grey} />
      </div>
    </Stage>
  );
}
