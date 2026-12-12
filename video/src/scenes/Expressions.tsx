import { Easing } from "remotion";
import { SCENES } from "../config";
import { Face, Reflected } from "../lib/face";
import { useLayout } from "../lib/layout";
import { Highlight, progress, Stage, useSeconds, Words } from "../lib/motion";
import { COLORS, FONTS } from "../lib/theme";

const S = SCENES.expressions;
const CAST = [
  { avatar: "priya", state: "idle" },
  { avatar: "mei", state: "happy" },
  { avatar: "amara", state: "thinking" },
  { avatar: "aarav", state: "talking" },
] as const;

/** Four portraits; one after another they change state. */
export function Expressions() {
  const t = useSeconds();
  const { pick } = useLayout();
  const SIZE = pick(340, 225, 225);
  return (
    <Stage fadeIn={S.fadeIn} fadeOut={S.fadeOut}>
      <Highlight y={`${pick(430, 420, 760)}px`} size={2000} />
      <div style={{ position: "absolute", left: 0, right: 0, top: pick(170, 270, 620), display: "flex", justifyContent: "center", gap: pick(90, 36, 36), transform: `scale(${1 + 0.04 * progress(t, [0, S.seconds], Easing.inOut(Easing.sin))})` }}>
        {CAST.map(({ avatar, state }, i) => {
          const weight = i === 0 ? 0 : progress(t, [S.switches[i - 1], S.switches[i - 1] + 0.45], Easing.inOut(Easing.cubic));
          const lit = i === 0 || weight > 0.5;
          return (
            <div key={avatar} style={{ display: "grid", justifyItems: "center", gap: pick(190, 140, 140) }}>
              <Reflected>
                <Face look={{ avatar, shape: "circle" }} size={SIZE} controls={{ time: t, state: "idle" }} to={{ time: t, state }} weight={weight} />
              </Reflected>
              <span style={{ fontFamily: FONTS.text, fontSize: 56, fontWeight: 500, color: lit ? COLORS.white : COLORS.grey, opacity: lit ? 0.8 : 0.6 }}>{state}</span>
            </div>
          );
        })}
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: pick(900, 880, 1400) }}>
        <Words text="Idle. Happy. Thinking. Talking." at={S.captionAt} size={pick(72, 58, 58)} />
      </div>
    </Stage>
  );
}
