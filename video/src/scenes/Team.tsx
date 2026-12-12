import { AbsoluteFill, Easing, interpolate } from "remotion";
import { SCENES } from "../config";
import { useLayout } from "../lib/layout";
import { progress, Stage, useSeconds, Words } from "../lib/motion";
import { Wall, wallSize } from "../lib/team";

const S = SCENES.team;

/** A wall of different people who all turn to the cursor as it passes. */
export function Team() {
  const t = useSeconds();
  const { width, pick } = useLayout();
  const columns = pick(12, 12, 6);
  const wall = wallSize(columns);
  const left = (width - wall.width) / 2;
  const rise = progress(t, S.rise, Easing.inOut(Easing.sin));
  const sweep = progress(t, S.wave, Easing.inOut(Easing.sin));
  // The cursor stays inside what the camera sees, however far the wall runs past it.
  const from = Math.max(0, -left) + 160;
  const to = Math.min(wall.width, width - left) - 160;
  const cursor = { x: interpolate(sweep, [0, 1], [from, to]), y: wall.height * 0.5 - Math.sin(sweep * Math.PI) * 190 };
  const turned = (x: number, y: number) => {
    const delay = S.wave[0] + Math.max(0, Math.min(1, (x + left) / width)) * 1.8 + (y / wall.height) * 0.2;
    return progress(t, [delay, delay + 0.45]);
  };

  return (
    <Stage fadeIn={S.fadeIn} fadeOut={S.fadeOut}>
      <AbsoluteFill style={{ perspective: 2200, overflow: "hidden", height: pick(880, 880, 1660) }}>
        <div style={{ position: "absolute", left, top: pick(-90, -90, -60), width: wall.width, height: wall.height, transformOrigin: pick("50% 50%", "50% 50%", "50% 30%"), transform: `translateY(${interpolate(rise, [0, 1], [pick(-200, -200, -240), 40])}px) scale(${interpolate(rise, [0, 1], pick([1.2, 0.9], [1.2, 0.9], [1.3, 1.0]))}) rotateX(${interpolate(rise, [0, 1], [16, 6])}deg)` }}>
          <Wall t={t} columns={columns} cursor={cursor} cursorOpacity={progress(t, [1.2, 1.6]) * (1 - progress(t, [4.4, 4.9]))} turned={turned} />
        </div>
      </AbsoluteFill>
      <div style={{ position: "absolute", left: 0, right: 0, top: pick(916, 920, 1700) }}>
        <Words text="Built for team pages." at={S.captionAt} size={80} />
      </div>
    </Stage>
  );
}
