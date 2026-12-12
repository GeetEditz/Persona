import { AbsoluteFill, Easing } from "remotion";
import { HERO, SCENES } from "../config";
import { Face } from "../lib/face";
import { useLayout } from "../lib/layout";
import { Highlight, progress, Stage, useSeconds, Words } from "../lib/motion";
import { COLORS } from "../lib/theme";
import { useHeroSize } from "./ColdOpen";

const S = SCENES.everyName;
const FROM = SCENES.coldOpen.endScale;

/** The same face as the camera pulls back, and the line it stands for. */
export function EveryName() {
  const t = useSeconds();
  const { height, pick } = useLayout();
  const size = useHeroSize();
  // How small the face ends up, how far it rises to make room, and where the words go.
  const to = pick(0.66, 0.66, 0.88);
  const lift = pick(170, 160, 220);
  const words = { top: pick(700, 710, 1250), size: pick(112, 108, 136) };
  const pull = progress(t, S.pull, Easing.inOut(Easing.cubic));
  return (
    <Stage fadeOut={S.fadeOut}>
      <Highlight y={`${height / 2 - lift * pull}px`} />
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", transform: `translateY(${-lift * pull}px) scale(${FROM + (to - FROM) * pull})` }}>
        <Face look={{ ...HERO, shape: "circle" }} size={size} controls={{ time: SCENES.coldOpen.seconds + t, lookAt: { x: 0, y: 0 }, smile: SCENES.coldOpen.smileTo }} />
      </AbsoluteFill>
      <div style={{ position: "absolute", left: 0, right: 0, top: words.top }}>
        <Words text="Every name." at={S.first} size={words.size} />
        <Words text="A real face." at={S.second} size={words.size} color={COLORS.grey} />
      </div>
    </Stage>
  );
}
