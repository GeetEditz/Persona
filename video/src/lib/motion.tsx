import { AbsoluteFill, Easing, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { COLORS, FONTS } from "./theme";

export const EASE = Easing.bezier(0.22, 1, 0.36, 1);

export function useSeconds() {
  const frame = useCurrentFrame();
  return frame / useVideoConfig().fps;
}

/** 0 to 1 between two times, on the film's easing. */
export const progress = (t: number, [from, to]: readonly [number, number], easing = EASE) =>
  interpolate(t, [from, to], [0, 1], { easing, extrapolateLeft: "clamp", extrapolateRight: "clamp" });

/** Words rise 24px, fade in and lose a slight blur, 60ms apart. */
export function Words({ text, at, size = 72, color = COLORS.white }: { text: string; at: number; size?: number; color?: string }) {
  const t = useSeconds();
  return (
    <div style={{ display: "flex", justifyContent: "center", gap: "0.26em", fontFamily: FONTS.title, fontWeight: 600, fontSize: size, lineHeight: 1.1, letterSpacing: "-0.03em", color }}>
      {text.split(" ").map((word, i) => {
        const p = progress(t, [at + i * 0.06, at + i * 0.06 + 0.8]);
        return (
          <span key={i} style={{ display: "inline-block", opacity: p, transform: `translateY(${(1 - p) * 24}px)`, filter: p < 1 ? `blur(${(1 - p) * 6}px)` : undefined }}>
            {word}
          </span>
        );
      })}
    </div>
  );
}

/** The one gradient in the film: a faint light behind the hero object. */
export function Highlight({ x = "50%", y = "50%", size = 1500, opacity = 1 }: { x?: string; y?: string; size?: number; opacity?: number }) {
  return (
    <div style={{ position: "absolute", left: x, top: y, width: size, height: size, transform: "translate(-50%, -50%)", opacity, background: "radial-gradient(closest-side, rgba(255,255,255,0.09), rgba(255,255,255,0.03) 55%, rgba(255,255,255,0))" }} />
  );
}

/** Black stage; the whole shot fades through black at its ends. */
export function Stage({ children, fadeIn, fadeOut }: { children: React.ReactNode; fadeIn?: readonly [number, number]; fadeOut?: readonly [number, number] }) {
  const t = useSeconds();
  const opacity = (fadeIn ? progress(t, fadeIn) : 1) * (fadeOut ? 1 - progress(t, fadeOut, Easing.inOut(Easing.quad)) : 1);
  return (
    <AbsoluteFill style={{ background: COLORS.black }}>
      <AbsoluteFill style={{ opacity }}>{children}</AbsoluteFill>
    </AbsoluteFill>
  );
}
