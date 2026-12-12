import { useMemo, type CSSProperties, type ReactNode } from "react";
import { avatarPose, buildAvatarSvg, EXECUTIVE_PACK, poseAvatar, type AvatarBaseOptions, type AvatarPose, type AvatarState, type FrameControls } from "persona-avatars/core";

export type Controls = FrameControls & { state?: AvatarState };

const mix = (a: number, b: number, w: number) => a + (b - a) * w;
const pair = (a: [number, number], b: [number, number], w: number): [number, number] => [mix(a[0], b[0], w), mix(a[1], b[1], w)];

/** Between two poses, so a change of state or gaze eases instead of jumping. */
function between(a: AvatarPose, b: AvatarPose, w: number): AvatarPose {
  return {
    breathe: mix(a.breathe, b.breathe, w),
    blink: mix(a.blink, b.blink, w),
    gaze: pair(a.gaze, b.gaze, w),
    iris: pair(a.iris, b.iris, w),
    head: { x: mix(a.head.x, b.head.x, w), y: mix(a.head.y, b.head.y, w), rotate: mix(a.head.rotate, b.head.rotate, w) },
    brows: mix(a.brows, b.brows, w),
    tilt: mix(a.tilt, b.tilt, w),
    smile: mix(a.smile, b.smile, w),
    mouth: w > 0.5 ? b.mouth : a.mouth,
  };
}

export function useBuilt(look: AvatarBaseOptions) {
  const key = JSON.stringify(look);
  return useMemo(() => {
    const built = buildAvatarSvg(EXECUTIVE_PACK, JSON.parse(key) as AvatarBaseOptions, false);
    const phase = Number(Object.entries(built.dataAttributes).find(([name]) => name.endsWith("-phase"))?.[1] ?? 0);
    return { ...built, phase };
  }, [key]);
}

export function Svg({ markup, size, style }: { markup: string; size: number; style?: CSSProperties }) {
  return <svg viewBox="0 0 160 160" width={size} height={size} fill="none" style={{ display: "block", ...style }} dangerouslySetInnerHTML={{ __html: markup }} />;
}

/** A living portrait, posed by the library's own timeline code. */
export function Face({ look, size, controls, to, weight = 0, style }: { look: AvatarBaseOptions; size: number; controls: Controls; to?: Controls; weight?: number; style?: CSSProperties }) {
  const built = useBuilt(look);
  let pose = avatarPose(controls, built.phase);
  if (to && weight > 0) pose = between(pose, avatarPose(to, built.phase), Math.min(1, weight));
  return <Svg markup={poseAvatar(built.innerMarkup, pose)} size={size} style={style} />;
}

const FADE = "linear-gradient(to top, black, transparent 65%)";

/** The floor under a row: the same thing upside down, 12% and fading out. */
export function Reflected({ children, gap = 6 }: { children: ReactNode; gap?: number }) {
  return (
    <div style={{ position: "relative" }}>
      {children}
      <div style={{ position: "absolute", left: 0, right: 0, top: `calc(100% + ${gap}px)`, transform: "scaleY(-1)", opacity: 0.12, maskImage: FADE, WebkitMaskImage: FADE }}>
        {children}
      </div>
    </div>
  );
}
