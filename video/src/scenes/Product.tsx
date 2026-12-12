import { PALETTES, type AvatarShape } from "persona-avatars/core";
import catalog from "persona-avatars/catalog";
import { Easing, interpolate } from "remotion";
import { SCENES, SITE_HOST } from "../config";
import { Face } from "../lib/face";
import { useLayout } from "../lib/layout";
import { progress, Stage, useSeconds, Words } from "../lib/motion";
import { FONTS } from "../lib/theme";

const S = SCENES.product;
const INK = "#f2f2f0";
const MUTED = "#9b9ea6";
const LINE = "rgba(242,242,240,0.12)";
const SHAPES: AvatarShape[] = ["auto", "circle", "squircle", "square"];

const Dots = ({ colors }: { colors: readonly string[] }) => (
  <span style={{ display: "inline-flex" }}>
    {colors.slice(0, 3).map((c, i) => <i key={i} style={{ width: 16, height: 16, borderRadius: 8, background: c, marginLeft: i ? -5 : 0 }} />)}
  </span>
);
const pill = { display: "flex", alignItems: "center", gap: 10, height: 62, boxSizing: "border-box", padding: "0 10px", border: `1px solid ${LINE}`, borderRadius: 999, background: "#0e0f12" } as const;

/** The /library page, rebuilt with real portraits. */
export function Product() {
  const t = useSeconds();
  const { width, kind, pick } = useLayout();
  const wide = kind === "wide";
  const BROWSER = { width: pick(1500, 1000, 1000), height: pick(800, 910, 1200) };
  const dockTop = BROWSER.height - 90;
  // The dock is centred: a 398px shape pill, a gap, a 190px palette pill. The cursor aims from that.
  const left = (BROWSER.width - 602) / 2;
  const AT = {
    shape: { x: left + 296, y: dockTop + 32 },
    menu: { x: left + 507, y: dockTop + 32 },
    ocean: { x: left + 477, y: dockTop - 142 },
  };
  const shape: AvatarShape = t >= S.shapeAt ? "squircle" : "auto";
  const colors = t >= S.paletteAt ? ("ocean" as const) : undefined;
  const menu = t >= S.menuAt && t < S.paletteAt;
  const stops = [0.6, S.shapeAt - 0.1, S.shapeAt + 0.3, S.menuAt - 0.1, S.menuAt + 0.15, S.paletteAt - 0.1];
  const move = (axis: "x" | "y", start: number) =>
    interpolate(t, stops, [start, AT.shape[axis], AT.shape[axis], AT.menu[axis], AT.menu[axis], AT.ocean[axis]], { easing: Easing.inOut(Easing.cubic), extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const pressed = [S.shapeAt, S.menuAt, S.paletteAt].some((at) => Math.abs(t - at) < 0.09);
  const glide = progress(t, [0, S.seconds], Easing.inOut(Easing.sin));

  return (
    <Stage fadeIn={S.fadeIn} fadeOut={S.fadeOut}>
      <div style={{ position: "absolute", left: (width - BROWSER.width) / 2, top: pick(80, 24, 240), ...BROWSER, perspective: 2400 }}>
        <div style={{ width: "100%", height: "100%", position: "relative", overflow: "hidden", borderRadius: 24, border: "1px solid rgba(255,255,255,0.18)", background: "#000", fontFamily: FONTS.text, color: INK, transform: `rotateY(${interpolate(glide, [0, 1], [-7, 5])}deg) rotateX(2deg) scale(${interpolate(glide, [0, 1], [0.97, 1.02])})` }}>
          <div style={{ height: 58, display: "flex", alignItems: "center", gap: 10, padding: "0 22px", background: "#0e0f12", borderBottom: `1px solid ${LINE}` }}>
            {[0, 1, 2].map((i) => <i key={i} style={{ width: 14, height: 14, borderRadius: 7, background: "#2c2c30" }} />)}
            <span style={{ margin: "0 auto", padding: "7px 90px", borderRadius: 999, background: "#16171b", color: MUTED, fontSize: 19 }}>{SITE_HOST}/library</span>
          </div>

          <div style={{ position: "absolute", left: wide ? 110 : 60, top: 96, width: wide ? 600 : 880 }}>
            <div style={{ fontFamily: FONTS.title, fontWeight: 800, fontSize: 82, letterSpacing: "-0.04em", lineHeight: 1 }}>Library</div>
            <div style={{ display: "flex", gap: 18, marginTop: 16, fontSize: 19, color: MUTED }}><span>persona-avatars</span><span>{catalog.length} pinned portraits</span><span>endless from names</span></div>
            <div style={{ marginTop: 44, fontFamily: FONTS.title, fontWeight: 700, fontSize: 28 }}>Try a name</div>
            <div style={{ marginTop: 16, paddingBottom: 14, borderBottom: `1px solid ${LINE}`, fontSize: 26 }}>Maria Mitchell</div>
            <div style={{ display: "flex", alignItems: "center", gap: 30, marginTop: 34 }}>
              {[200, 92, 62, 40].map((size) => <Face key={size} look={{ name: "Maria Mitchell", shape, colors }} size={size} controls={{ time: t }} />)}
            </div>
          </div>

          <div style={{ position: "absolute", left: wide ? 800 : 60, top: wide ? 112 : 612, width: wide ? 600 : 880 }}>
            <div style={{ display: "flex", alignItems: "baseline", gap: 12, fontFamily: FONTS.title, fontWeight: 700, fontSize: 28 }}>Executive <span style={{ fontFamily: FONTS.text, fontWeight: 400, fontSize: 19, color: MUTED }}>{catalog.length} of {catalog.length}</span></div>
            <div style={{ display: "grid", gridTemplateColumns: `repeat(${wide ? 4 : 6}, 1fr)`, rowGap: 30, marginTop: 30, justifyItems: "center" }}>
              {catalog.slice(0, pick(16, 12, 24)).map((entry, i) => (
                <div key={entry.id} style={{ display: "grid", justifyItems: "center", gap: 10 }}>
                  <Face look={{ avatar: entry.id, shape, colors }} size={112} controls={{ time: t + i * 0.41 }} />
                  <span style={{ fontSize: 18, color: MUTED }}>{entry.name}</span>
                </div>
              ))}
            </div>
          </div>

          <div style={{ position: "absolute", left: 0, right: 0, top: dockTop, display: "flex", justifyContent: "center", gap: 14 }}>
            <div style={pill}>
              <span style={{ width: 120, textAlign: "center", fontFamily: FONTS.title, fontWeight: 700, fontSize: 20, textTransform: "capitalize" }}>{shape}</span>
              {SHAPES.map((option) => (
                <span key={option} style={{ width: 54, height: 44, borderRadius: 999, display: "flex", alignItems: "center", justifyContent: "center", background: shape === option ? INK : "transparent" }}>
                  <i style={{ width: 20, height: 20, boxSizing: "border-box", border: `2.5px ${option === "auto" ? "dashed" : "solid"} ${shape === option ? "#000" : MUTED}`, borderRadius: option === "square" ? 2 : option === "squircle" ? 6 : 10 }} />
                </span>
              ))}
            </div>
            <div style={{ ...pill, width: 190, justifyContent: "center", fontFamily: FONTS.title, fontWeight: 700, fontSize: 20, textTransform: "capitalize" }}>
              <Dots colors={colors ? PALETTES.ocean : ["#D9E2EB", "#EADFCD", "#D5E0D4"]} />
              {colors ?? "default"}
            </div>
          </div>
          {menu && (
            <div style={{ position: "absolute", left: AT.menu.x - 140, top: dockTop - 226, width: 280, padding: 10, borderRadius: 24, border: `1px solid ${LINE}`, background: "#0e0f12", display: "grid", gap: 4, fontFamily: FONTS.title, fontWeight: 600, fontSize: 19, textTransform: "capitalize", opacity: progress(t, [S.menuAt, S.menuAt + 0.15]) }}>
              {(["editorial", "ocean", "earth"] as const).map((key) => (
                <span key={key} style={{ display: "flex", alignItems: "center", gap: 14, padding: "12px 18px", borderRadius: 14, background: key === "ocean" && t > S.paletteAt - 0.3 ? "#26272c" : "transparent" }}><Dots colors={PALETTES[key]} />{key}</span>
              ))}
            </div>
          )}
          <svg width="34" height="34" viewBox="0 0 24 24" style={{ position: "absolute", left: move("x", BROWSER.width * 0.8), top: move("y", BROWSER.height * 0.6), transform: `scale(${pressed ? 0.85 : 1})`, transformOrigin: "0 0" }}>
            <path d="M3 2l7.5 19 2.4-7.6L20.5 11z" fill="#fff" stroke="#000" strokeWidth="1.4" strokeLinejoin="round" />
          </svg>
        </div>
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: pick(938, 966, 1540) }}>
        <Words text="Make yours." at={S.captionAt} size={pick(80, 76, 112)} />
      </div>
    </Stage>
  );
}
