import { Avatar } from "persona-avatars";
import { AbsoluteFill, Easing } from "remotion";
import { HERO, SCENES } from "../config";
import { useLayout } from "../lib/layout";
import { Highlight, progress, Stage, useSeconds } from "../lib/motion";

const S = SCENES.coldOpen;
export const useHeroSize = () => useLayout().pick(780, 780, 880);

/** One face out of the dark. It opens its eyes and looks at you. */
export function ColdOpen() {
  const t = useSeconds();
  const size = useHeroSize();
  const arrive = progress(t, S.avatarFadeIn);
  const open = progress(t, S.eyesOpen, Easing.inOut(Easing.cubic));
  // A second, ordinary 110ms blink once the eyes are open.
  const flick = Math.max(0, 1 - Math.abs(t - S.blinkAt) / 0.07);
  const push = 1 + (S.endScale - 1) * progress(t, [0, S.seconds], Easing.inOut(Easing.sin));

  return (
    <Stage>
      <Highlight opacity={arrive} />
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", opacity: arrive, transform: `scale(${push})` }}>
        <Avatar {...HERO} size={size} shape="circle" time={t} lookAt={{ x: 0, y: 0 }} smile={S.smileTo * progress(t, S.smile, Easing.inOut(Easing.cubic))} blink={Math.max(1 - open, flick)} />
      </AbsoluteFill>
    </Stage>
  );
}
