import { PersonaMark } from "persona-avatars/mark";
import { AbsoluteFill } from "remotion";
import { SCENES, SITE_HOST } from "../config";
import { useLayout } from "../lib/layout";
import { Highlight, progress, Stage, useSeconds, Words } from "../lib/motion";
import { COLORS } from "../lib/theme";

const S = SCENES.end;

/** The mark arrives, then the name and where to find it. */
export function EndCard() {
  const t = useSeconds();
  const { pick } = useLayout();
  const mark = pick(360, 360, 480);
  return (
    <Stage fadeOut={S.fadeOut}>
      <Highlight y={`${pick(380, 380, 760)}px`} opacity={progress(t, [S.markAt, S.markAt + 0.8])} />
      <AbsoluteFill style={{ alignItems: "center" }}>
        <div style={{ marginTop: pick(200, 200, 500), height: mark, opacity: progress(t, [S.markAt, S.markAt + 0.35]) }}>
          <PersonaMark size={mark} time={Math.max(0, t - S.markAt)} intro />
        </div>
      </AbsoluteFill>
      <div style={{ position: "absolute", left: 0, right: 0, top: pick(610, 610, 1090) }}>
        <Words text="persona" at={S.wordAt} size={pick(160, 160, 200)} />
        <div style={{ height: 36 }} />
        <Words text={SITE_HOST} at={S.urlAt} size={pick(56, 56, 62)} color={COLORS.grey} />
      </div>
    </Stage>
  );
}
