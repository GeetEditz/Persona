import { Easing } from "remotion";
import { SCENES, TYPED_NAME } from "../config";
import { Face } from "../lib/face";
import { useLayout } from "../lib/layout";
import { Highlight, progress, Stage, useSeconds, Words } from "../lib/motion";

const S = SCENES.code;
const MONO = 'ui-monospace, "Cascadia Mono", Menlo, Consolas, monospace';
/** Token colours from the site's dark theme. */
const TK = { keyword: "#c792ea", string: "#7fd88f", tag: "#82aaff", attr: "#f7a86b", plain: "#f2f2f0" };

type Token = [string, string];
const INSTALL: Token[] = [["npm", TK.keyword], [" i persona-avatars", TK.plain]];
const IMPORT: Token[] = [["import", TK.keyword], [" Avatar ", TK.plain], ["from", TK.keyword], [' "persona-avatars"', TK.string], [";", TK.plain]];
const USAGE: Token[] = [["<Avatar", TK.tag], [" name", TK.attr], ["=", TK.plain], [`"${TYPED_NAME}"`, TK.string], [" interactive", TK.attr], [" />", TK.tag]];

/** The same snippet, broken for a narrow frame so the type stays large. */
const NARROW: Token[][] = [
  INSTALL,
  [["import", TK.keyword], [" Avatar ", TK.plain], ["from", TK.keyword]],
  [['  "persona-avatars"', TK.string], [";", TK.plain]],
  [["<Avatar", TK.tag], [" name", TK.attr], ["=", TK.plain], [`"${TYPED_NAME}"`, TK.string]],
  [["  interactive", TK.attr], [" />", TK.tag]],
];

/** A line of code, typed up to `shown` (0 to 1). */
function Line({ tokens, shown }: { tokens: Token[]; shown: number }) {
  const typed = Math.round(tokens.reduce((n, [text]) => n + text.length, 0) * shown);
  // How many characters come before each token.
  const before = tokens.map((_, i) => tokens.slice(0, i).reduce((n, [text]) => n + text.length, 0));
  return (
    <div style={{ whiteSpace: "pre", height: 96, lineHeight: "96px" }}>
      {tokens.map(([text, color], i) => <span key={i} style={{ color }}>{text.slice(0, Math.max(0, typed - before[i]))}</span>)}
    </div>
  );
}

/** Install, use, and there it is. */
export function Code() {
  const t = useSeconds();
  const { width, kind, pick } = useLayout();
  const panel = pick(1560, 1000, 1000);
  const face = pick(380, 320, 520);
  const faceTop = pick(500, 620, 900);
  const typing = (from: number, to: number) => progress(t, [from, to], Easing.linear);
  const half = (S.usage[0] + S.usage[1]) / 2;
  const arrive = progress(t, [S.avatarAt, S.avatarAt + 0.6]);
  const blink = Math.max(0, 1 - Math.abs(t - S.blinkAt) / 0.09);
  return (
    <Stage fadeIn={S.fadeIn} fadeOut={S.fadeOut}>
      <Highlight y={`${faceTop + face / 2}px`} opacity={arrive} />
      <div style={{ position: "absolute", left: (width - panel) / 2, top: pick(90, 50, 240), width: panel, boxSizing: "border-box", padding: pick("34px 64px", "30px 44px", "30px 44px"), borderRadius: 32, border: "2px solid rgba(242,242,240,0.12)", background: "#08090b", fontFamily: MONO, fontSize: 56 }}>
        {kind === "wide" ? (
          <>
            <Line tokens={INSTALL} shown={progress(t, S.install, Easing.linear)} />
            <Line tokens={IMPORT} shown={t > S.usage[0] - 0.15 ? 1 : 0} />
            <Line tokens={USAGE} shown={progress(t, S.usage, Easing.linear)} />
          </>
        ) : (
          NARROW.map((tokens, i) => (
            <Line key={i} tokens={tokens} shown={i === 0 ? typing(S.install[0], S.install[1]) : i < 3 ? (t > S.usage[0] - 0.15 ? 1 : 0) : i === 3 ? typing(S.usage[0], half) : typing(half, S.usage[1])} />
          ))
        )}
      </div>
      <div style={{ position: "absolute", left: (width - face) / 2, top: faceTop, opacity: arrive, transform: `translateY(${(1 - arrive) * 24}px)` }}>
        <Face look={{ name: TYPED_NAME, shape: "circle" }} size={face} controls={{ time: t, blink, smile: progress(t, [S.blinkAt + 0.2, S.blinkAt + 0.7]) * 0.7 }} />
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: pick(922, 970, 1520) }}>
        <Words text="One line. Zero dependencies." at={S.captionAt} size={pick(72, 56, 60)} />
      </div>
    </Stage>
  );
}
