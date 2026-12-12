import { PersonaMark } from "persona-avatars/mark";
import { AbsoluteFill } from "remotion";
import { SCENES, SITE_HOST } from "../config";
import { Highlight, progress, Stage, useSeconds, Words } from "../lib/motion";
import { COLORS } from "../lib/theme";

const S = SCENES.end;

/** The mark arrives, then the name and where to find it. */
export function EndCard() {
  const t = useSeconds();
  return (
    <Stage fadeOut={S.fadeOut}>
      <Highlight y="380px" opacity={progress(t, [S.markAt, S.markAt + 0.8])} />
      <AbsoluteFill style={{ alignItems: "center" }}>
        <div style={{ marginTop: 200, height: 360, opacity: progress(t, [S.markAt, S.markAt + 0.35]) }}>
          <PersonaMark size={360} time={Math.max(0, t - S.markAt)} intro />
        </div>
      </AbsoluteFill>
      <div style={{ position: "absolute", left: 0, right: 0, top: 610 }}>
        <Words text="persona" at={S.wordAt} size={160} />
        <div style={{ height: 36 }} />
        <Words text={SITE_HOST} at={S.urlAt} size={56} color={COLORS.grey} />
      </div>
    </Stage>
  );
}
