import { AbsoluteFill, Easing } from "remotion";
import { HERO_LOOP } from "../config";
import { useLayout } from "../lib/layout";
import { progress, useSeconds } from "../lib/motion";
import { Wall, wallSize } from "../lib/team";

const { seconds: LENGTH, blend: BLEND } = HERO_LOOP;

/** The wall at any time. The camera and the cursor go round exactly once per loop. */
function At({ t }: { t: number }) {
  const { width, height } = useLayout();
  const wall = wallSize(12);
  const turn = (t / LENGTH) * Math.PI * 2;
  const cursor = { x: wall.width / 2 - Math.cos(turn) * 620, y: wall.height / 2 - Math.sin(turn) * 260 };
  return (
    <AbsoluteFill style={{ background: "#000", perspective: 2200, overflow: "hidden" }}>
      <div style={{ position: "absolute", left: (width - wall.width) / 2, top: (height - wall.height) / 2, width: wall.width, height: wall.height, transform: `translateY(${-20 * Math.cos(turn)}px) scale(${1.04 + 0.04 * Math.sin(turn)}) rotateX(8deg) rotateY(${3 * Math.sin(turn)}deg)` }}>
        <Wall t={t} columns={12} cursor={cursor} cursorOpacity={0.9} turned={() => 1} />
      </div>
    </AbsoluteFill>
  );
}

/**
 * Seamless: blinks and breathing do not repeat every nine seconds, so the last second dissolves into the
 * moments before the first frame.
 */
export function HeroLoop() {
  const t = useSeconds();
  const into = progress(t, [LENGTH - BLEND, LENGTH], Easing.inOut(Easing.sin));
  return (
    <AbsoluteFill>
      <At t={t} />
      {into > 0 && (
        <AbsoluteFill style={{ opacity: into }}>
          <At t={t - LENGTH} />
        </AbsoluteFill>
      )}
    </AbsoluteFill>
  );
}
