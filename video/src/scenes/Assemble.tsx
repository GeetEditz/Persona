import { useMemo } from "react";
import { avatarPose, EXECUTIVE_PACK, poseAvatar } from "persona-avatars/core";
import { AbsoluteFill, Easing } from "remotion";
import { SCENES, TYPED_NAME } from "../config";
import { Svg, useBuilt } from "../lib/face";
import { useLayout } from "../lib/layout";
import { Highlight, progress, Stage, useSeconds, Words } from "../lib/motion";
import { COLORS, FONTS } from "../lib/theme";

const S = SCENES.assemble;

/** The library's own back-to-front order, as [part slot, layer]. Each row arrives as one step. */
const STEPS: [string, string][][] = [
  [["hair", "hair-back"]],
  [["outfit", "body"]],
  [["base", "neck"]],
  [["outfit", "collar"], ["tie", "tie"], ["outfit", "lapel"]],
  [["hair", "hair-drape"], ["base", "ears"]],
  [["face", "face"]],
  [["mark", "mark"], ["nose", "nose"], ["beard", "beard"]],
  [["mouth", "mouth"]],
  [["eyes", "lids"], ["eyes", "eyes"]],
  [["brows", "brows"]],
  [["glasses", "glasses"]],
  [["hair", "hair-front"]],
  [["earrings", "earrings"]],
];

/** Cuts the finished portrait into the runs of markup that each step draws. */
function cut(markup: string, recipe: Record<string, string>, tokens: Record<string, string>) {
  const uid = markup.match(/clipPath id="([^"]+)-frame"/)![1];
  const parts = EXECUTIVE_PACK.parts as Record<string, Record<string, Record<string, string>>>;
  const fill = (s: string) => s.replace(/__t:(\w+)__/g, (_, name: string) => tokens[name]).replaceAll("__uid__", uid);
  let from = markup.indexOf('<g data-part="bust">');
  const steps: string[][] = [];
  for (const step of STEPS) {
    const pieces: string[] = [];
    for (const [slot, layer] of step) {
      if (slot === "tie" && recipe.outfit !== "blazer") continue;
      const source = parts[slot]?.[slot === "base" ? "standard" : recipe[slot]]?.[layer];
      if (!source) continue;
      let piece = fill(source);
      let at = markup.indexOf(piece, from);
      if (slot === "mouth") {
        // The composed mouth hides the shapes that are not showing, so take everything up to the eyes.
        at = markup.indexOf('<g data-part="mouth-rest">', from);
        const next = parts.eyes[recipe.eyes].lids || parts.eyes[recipe.eyes].eyes;
        piece = markup.slice(at, markup.indexOf(fill(next), at));
      }
      if (at < 0) throw new Error(`Layer ${slot}/${layer} is missing from the composed portrait.`);
      pieces.push(piece);
      from = at + piece.length;
    }
    if (pieces.length) steps.push(pieces);
  }
  return steps;
}

/** A name is typed, and the face it makes is drawn back to front. */
export function Assemble() {
  const t = useSeconds();
  const { pick } = useLayout();
  const face = pick(540, 540, 780);
  const at = { field: pick(80, 80, 320), face: pick(260, 260, 560), caption: pick(850, 850, 1460), text: pick(72, 72, 80) };
  // 6 screen pixels, in drawing units.
  const slide = (6 * 160) / face;
  const built = useBuilt({ name: TYPED_NAME, shape: "circle" });
  const steps = useMemo(() => cut(built.innerMarkup, built.resolved.recipe as unknown as Record<string, string>, built.resolved.tokens), [built]);

  const backdrop = progress(t, [S.enter, S.enter + 0.3]);
  let markup = built.innerMarkup;
  steps.forEach((pieces, i) => {
    const start = S.layers.from + i * S.layers.stagger;
    const p = progress(t, [start, start + S.layers.each]);
    for (const piece of pieces) markup = markup.replace(piece, () => `<g opacity="${p.toFixed(3)}" transform="translate(0 ${((1 - p) * slide).toFixed(3)})">${piece}</g>`);
  });
  const smile = progress(t, S.smile, Easing.inOut(Easing.cubic)) * 0.8;
  markup = poseAvatar(markup, avatarPose({ time: t, lookAt: { x: 0, y: 0 }, smile }, built.phase));

  const typed = TYPED_NAME.slice(0, Math.round(progress(t, S.typing, Easing.linear) * TYPED_NAME.length));
  const press = Math.max(0, 1 - Math.abs(t - S.enter) / 0.12);
  const caret = t < S.enter && Math.floor(t * 2) % 2 === 0;

  return (
    <Stage fadeIn={S.fadeIn} fadeOut={S.fadeOut}>
      <Highlight y={`${at.face + face / 2}px`} opacity={backdrop} />
      <div style={{ position: "absolute", left: "50%", marginLeft: -350, top: at.field, width: 700, height: 108, boxSizing: "border-box", borderRadius: 999, border: `2px solid rgba(242,242,240,${0.16 + press * 0.5})`, background: "#0e0f12", transform: `scale(${1 - press * 0.02})`, display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0 30px 0 46px", fontFamily: FONTS.text, fontSize: 56, fontWeight: 500, color: COLORS.white }}>
        <span style={{ whiteSpace: "pre" }}>
          {typed}
          <span style={{ display: "inline-block", width: 3, height: 56, marginLeft: 3, verticalAlign: "-10px", background: COLORS.white, opacity: caret ? 1 : 0 }} />
        </span>
        <span style={{ fontSize: 40, color: press > 0 ? COLORS.white : COLORS.grey }}>↵</span>
      </div>
      <AbsoluteFill style={{ alignItems: "center" }}>
        <div style={{ marginTop: at.face, opacity: backdrop }}>
          <Svg markup={markup} size={face} />
        </div>
      </AbsoluteFill>
      <div style={{ position: "absolute", left: 0, right: 0, top: at.caption }}>
        <Words text="Generated from a name." at={S.captionAt} size={at.text} />
        <Words text="The same, every time." at={S.captionAt + 0.45} size={at.text} color={COLORS.grey} />
      </div>
    </Stage>
  );
}
