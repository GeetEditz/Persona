import { Avatar } from "persona-avatars";
import { Easing, interpolate } from "remotion";
import { HERO, SCENES } from "../config";
import { Cursor } from "../lib/cursor";
import { useLayout } from "../lib/layout";
import { Highlight, progress, Stage, useSeconds, Words } from "../lib/motion";

const S = SCENES.macro;
/** Screen pixels per unit of the avatar's 160 unit drawing: about 4x the cold open. */
const UNIT = 20;
/** The point between the eyes, in drawing units, and where it sits on screen. */
const EYES = { x: 80, y: 64.5 };
/** Half width and height of the cursor's orbit, in drawing units. It clears the eyes, brows and lenses. */
const ORBIT = { x: 21, y: 13.5 };

/** A point on a rounded rectangle around the eyes. */
function cursorAt(t: number) {
  const degrees = interpolate(t, S.cursor.map((k) => k[0]), S.cursor.map((k) => k[1]), {
    easing: Easing.inOut(Easing.cubic),
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const angle = (degrees * Math.PI) / 180;
  const corner = (v: number) => Math.sign(v) * Math.sqrt(Math.abs(v));
  return { x: corner(Math.cos(angle)) * ORBIT.x, y: corner(Math.sin(angle)) * ORBIT.y };
}

/** Close on the eyes. They follow the cursor. */
export function Macro() {
  const t = useSeconds();
  const { width, pick } = useLayout();
  const AT = { x: width / 2, y: pick(450, 450, 820) };
  const WINDOW = { width: pick(1180, 1000, 1000), height: pick(640, 640, 780) };
  const dot = cursorAt(t);
  // The eyes trail the cursor slightly, the way the live tracker eases toward the pointer.
  const seen = cursorAt(t - 0.12);
  const lookAt = { x: seen.x / 20, y: seen.y / 13 };
  const zoom = 1 + 0.05 * progress(t, [0, S.seconds], Easing.inOut(Easing.sin));
  const size = UNIT * 160;

  return (
    <Stage fadeIn={S.fadeIn} fadeOut={S.fadeOut}>
      <Highlight y={`${AT.y}px`} size={2100} />
      <div style={{ position: "absolute", left: AT.x - WINDOW.width / 2, top: AT.y - WINDOW.height / 2, width: WINDOW.width, height: WINDOW.height, borderRadius: WINDOW.height / 2, overflow: "hidden" }}>
        <div style={{ position: "absolute", left: WINDOW.width / 2, top: WINDOW.height / 2, transform: `scale(${zoom})`, transformOrigin: "0 0" }}>
          <Avatar {...HERO} size={size} shape="square" time={t} lookAt={lookAt} smile={0} style={{ position: "absolute", left: -EYES.x * UNIT, top: -EYES.y * UNIT, maxWidth: "none" }} />
        </div>
      </div>
      {/* The cursor rides the same zoom as the face, so it never drifts onto the eyes. */}
      <Cursor x={AT.x + dot.x * UNIT * zoom} y={AT.y + dot.y * UNIT * zoom} opacity={progress(t, [0.4, 0.9])} />
      <div style={{ position: "absolute", left: 0, right: 0, top: pick(862, 872, 1360) }}>
        <Words text="Eyes that follow." at={S.captionAt} size={84} />
      </div>
    </Stage>
  );
}
