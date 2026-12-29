/**
 * Jellies: glossy little blobs with pill eyes, each wearing or holding something: a cap, a sprout, a crown, a shield.
 * The body is one soft shape with a two-colour gradient, a bright rim and a gloss. It squishes as it breathes, blinks,
 * and looks toward the pointer, and its accessory bobs. Plain SVG and CSS, so it needs no script and no client
 * component to draw.
 */
import { BRAND } from "../brand.js";
import { escapeXml } from "./color.js";
import { hashSeed, rendezvous } from "./hash.js";
import { mix, shade, tone } from "./tone.js";
import type { AvatarMotion } from "./types.js";

const P = BRAND.prefix;
const MOTIONS: readonly AvatarMotion[] = ["auto", "hover", "always", "off"];

export const JELLY_PALETTES = ["natural", "soft", "deep", "mono"] as const;
export type JellyPalette = (typeof JELLY_PALETTES)[number];
export const JELLY_TILES = ["none", "circle", "squircle", "square"] as const;
export type JellyTile = (typeof JELLY_TILES)[number];
/** The colour a jelly wears in a palette: natural is as made. */
export const jellyTint = (hex: string, palette: JellyPalette): string => tone(hex, palette);

type Gear = "cap" | "sprout" | "bolt" | "ears" | "crown" | "orbit" | "shield" | "bulb" | "calendar" | "magnifier" | "headphones" | "hearts";
interface JellyDef { id: string; name: string; set: "play" | "work"; colour: string; top: string; bot: string; gear: Gear; note: string; happy?: boolean }

export const JELLIES: readonly JellyDef[] = [
  { id: "rascal", name: "Rascal", set: "play", colour: "#FF4A2E", top: "#FF2D3D", bot: "#FFA02E", gear: "cap", note: "A red jelly in a backwards cap." },
  { id: "sprout", name: "Sprout", set: "play", colour: "#3DDC5A", top: "#7BEF4A", bot: "#12B76A", gear: "sprout", note: "A green jelly with a leaf on its head." },
  { id: "mochi", name: "Mochi", set: "play", colour: "#FF3D8F", top: "#FF6FB0", bot: "#E0147A", gear: "ears", happy: true, note: "A pink jelly with cat ears and a happy face." },
  { id: "duke", name: "Duke", set: "play", colour: "#3A4BFF", top: "#4A63FF", bot: "#1A1CA0", gear: "crown", note: "A deep blue jelly with a golden crown." },
  { id: "comet", name: "Comet", set: "play", colour: "#8A4DFF", top: "#A66BFF", bot: "#4A1FC8", gear: "orbit", note: "A purple jelly with a ring and three moons." },
  { id: "crush", name: "Crush", set: "play", colour: "#FF5FA8", top: "#FF8AC4", bot: "#FF3D7F", gear: "hearts", happy: true, note: "A pink jelly with hearts floating by." },
  { id: "zap", name: "Zap", set: "work", colour: "#2F6BFF", top: "#4A3CFF", bot: "#22C8FF", gear: "bolt", note: "A blue jelly with a bolt of lightning." },
  { id: "guard", name: "Guard", set: "work", colour: "#18C8D8", top: "#35E0D0", bot: "#1A90E0", gear: "shield", note: "A teal jelly with a shield and a tick." },
  { id: "bright", name: "Bright", set: "work", colour: "#FF8A1E", top: "#FFB020", bot: "#FF5A1E", gear: "bulb", note: "An orange jelly with an idea." },
  { id: "plan", name: "Plan", set: "work", colour: "#B25BFF", top: "#8A5BFF", bot: "#FF7BD0", gear: "calendar", note: "A violet and pink jelly with a calendar." },
  { id: "seeker", name: "Seeker", set: "work", colour: "#2EC46A", top: "#5BE0A0", bot: "#1A8A3A", gear: "magnifier", note: "A green jelly with a magnifying glass." },
  { id: "beat", name: "Beat", set: "work", colour: "#E03DFF", top: "#FF5FD0", bot: "#7A3CFF", gear: "headphones", note: "A magenta jelly with headphones on." },
];
export type JellyId = (typeof JELLIES)[number]["id"];

export interface JelliesOptions {
  /** Seed: the same name always gives the same jelly. */
  name?: string;
  /** Pin one: "jellies/rascal" or "rascal". */
  avatar?: `jellies/${string}` | (string & {});
  motion?: AvatarMotion;
  /** Set the jelly on a tile. The default is none: just the jelly and its glow. */
  tile?: JellyTile;
  /** Wear a different set of colours. */
  palette?: JellyPalette;
  /** Accessible name; `true` uses the name or the jelly's. */
  title?: boolean | string;
}
export interface RenderJelliesOptions extends JelliesOptions {
  size?: number | string;
  /** Set false for strict CSP and load styles/jellies.css instead. */
  embedStyles?: boolean;
  nonce?: string;
}

export function resolveJelly({ name, avatar }: JelliesOptions = {}) {
  const wanted = avatar?.trim().toLowerCase().replace("jellies/", "");
  const pinned = JELLIES.find((j) => j.id === wanted);
  const seed = name?.trim() || BRAND.name;
  const jelly = pinned ?? JELLIES.find((j) => j.id === rendezvous(seed, "jellies", Object.fromEntries(JELLIES.map((x) => [x.id, 1]))))!;
  return { ...jelly, seed };
}

const BODY = "M26 122C22 80 44 46 80 46C116 46 138 80 134 122C133 134 122 140 80 140C38 140 27 134 26 122Z";
const BODY_EARS = "M26 124C22 88 34 62 46 56L42 34C42 28 48 26 52 30L68 48C76 46 84 46 92 48L108 30C112 26 118 28 118 34L114 56C126 62 138 88 134 124C133 136 122 142 80 142C38 142 27 136 26 124Z";

/** What each jelly carries. Positions are in the 160 by 160 drawing, drawn around the body. */
function drawGear(gear: Gear, uid: string, t: (hex: string) => string, c: string): { defs: string; art: string; front?: string; back?: string } {
  const sparks = (x: number, y: number, rot: number, col: string) =>
    `<g transform="translate(${x} ${y}) rotate(${rot})"><g data-part="spark" stroke="${t(col)}" stroke-width="3.4" stroke-linecap="round"><path d="M0 0L0 -9"/><path d="M-8 3L-13 -4" transform="rotate(-18)"/><path d="M8 3L13 -4" transform="rotate(18)"/></g></g>`;
  switch (gear) {
    case "cap":
      return { defs: "", art: `<g data-part="gear"><path d="M30 76C28 52 54 38 84 42C104 45 112 58 110 76Z" fill="${t("#2D2D38")}"/><path d="M30 76C12 74 10 62 22 59C36 57 54 66 68 76Z" fill="${t("#1C1C25")}"/><path d="M44 52C56 44 76 42 90 46" stroke="#FFFFFF" stroke-opacity=".22" stroke-width="3" stroke-linecap="round" fill="none"/></g>${sparks(132, 40, 25, "#FFB02E")}` };
    case "sprout":
      return { defs: `<linearGradient id="${uid}l" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${t("#C8FF4A")}"/><stop offset="1" stop-color="${t("#2FC24A")}"/></linearGradient>`, art: `<g data-part="gear"><path d="M80 50L80 40" stroke="${t("#3FBF3A")}" stroke-width="3" stroke-linecap="round"/><path d="M80 42C68 24 46 26 38 32C46 48 68 50 80 42Z" fill="url(#${uid}l)"/><path d="M80 42C92 24 114 26 122 32C114 48 92 50 80 42Z" fill="url(#${uid}l)"/><path d="M46 34C58 36 68 40 76 42M114 34C102 36 92 40 84 42" stroke="#FFFFFF" stroke-opacity=".35" stroke-width="1.4" fill="none"/></g>${sparks(28, 62, -50, "#8CFF4A")}` };
    case "bolt":
      return { defs: "", art: `<g data-part="gear"><path d="M118 22L98 54H112L104 80L132 44H116L126 22Z" fill="${t("#FFE23A")}" stroke="${t("#FFB300")}" stroke-width="2" stroke-linejoin="round"/></g>${sparks(142, 52, 40, "#FFD23A")}` };
    case "ears":
      return { defs: "", art: `<g data-part="gear"><path d="M45 44L47 58L58 52Z" fill="${t("#FF9BC8")}" fill-opacity=".8"/><path d="M115 44L113 58L102 52Z" fill="${t("#FF9BC8")}" fill-opacity=".8"/></g>${[[24, 60, 1.1], [140, 68, 0.9]].map(([x, y, k]) => `<path data-part="spark" d="M${x} ${y + 6 * k}C${x - 14 * k} ${y - 4 * k} ${x - 4 * k} ${y - 14 * k} ${x} ${y - 6 * k}C${x + 4 * k} ${y - 14 * k} ${x + 14 * k} ${y - 4 * k} ${x} ${y + 6 * k}Z" fill="${t("#FF4A90")}"/>`).join("")}` };
    case "crown":
      return { defs: `<linearGradient id="${uid}k" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${t("#FFE070")}"/><stop offset="1" stop-color="${t("#FFA800")}"/></linearGradient>`, art: `<g data-part="gear"><path d="M56 58L58 32L69 44L80 24L91 44L102 32L104 58Z" fill="url(#${uid}k)" stroke="${t("#C98200")}" stroke-width="1.6" stroke-linejoin="round"/><circle cx="58" cy="31" r="3.4" fill="${t("#FFE070")}"/><circle cx="80" cy="23" r="3.6" fill="${t("#FFE070")}"/><circle cx="102" cy="31" r="3.4" fill="${t("#FFE070")}"/><path d="M60 52H100" stroke="#FFFFFF" stroke-opacity=".4" stroke-width="2.2" stroke-linecap="round"/></g><path data-part="spark" d="M132 36L135 44L143 47L135 50L132 58L129 50L121 47L129 44Z" fill="${t("#FFE070")}"/>` };
    case "orbit":
      return {
        defs: "",
        back: `<g transform="rotate(-8 80 100)"><ellipse data-part="orbit" cx="80" cy="104" rx="64" ry="14" fill="none" stroke="${t("#B58CFF")}" stroke-width="3.4" stroke-dasharray="150 80" stroke-linecap="round" stroke-opacity=".5"/></g>`,
        art: `<g data-part="gear"><circle cx="80" cy="30" r="9" fill="${t("#B58CFF")}"/><circle cx="62" cy="40" r="6" fill="${t("#9A6BFF")}"/><circle cx="98" cy="40" r="6" fill="${t("#9A6BFF")}"/><circle cx="77" cy="27" r="2.6" fill="#FFFFFF" fill-opacity=".6"/></g>`,
        front: `<g transform="rotate(-8 80 100)"><ellipse data-part="orbit" cx="80" cy="104" rx="64" ry="14" fill="none" stroke="${t("#B58CFF")}" stroke-width="3.4" stroke-dasharray="150 80" stroke-linecap="round" stroke-opacity=".95"/></g>`,
      };
    case "shield":
      return { defs: `<linearGradient id="${uid}s" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${t("#4A9BFF")}"/><stop offset="1" stop-color="${t("#1E5BE0")}"/></linearGradient>`, art: `<g data-part="gear"><path d="M96 100L118 92L140 100V124C140 138 130 146 118 152C106 146 96 138 96 124Z" fill="url(#${uid}s)" stroke="${t("#CFE4FF")}" stroke-width="2.4" stroke-linejoin="round"/><path d="M107 122L115 130L130 112" stroke="#FFFFFF" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" fill="none"/></g>${sparks(142, 76, 50, "#35E0D0")}` };
    case "bulb":
      return { defs: `<radialGradient id="${uid}b" cx="40%" cy="35%" r="70%"><stop offset="0" stop-color="${t("#FFF6A0")}"/><stop offset="1" stop-color="${t("#FFC21A")}"/></radialGradient>`, art: `<g data-part="gear"><circle cx="80" cy="38" r="15" fill="url(#${uid}b)" stroke="${t("#FFE070")}" stroke-width="1.6"/><path d="M73 52H87M74 56H86" stroke="${t("#B8B8C8")}" stroke-width="3" stroke-linecap="round"/><path d="M75 38L79 44L83 36L86 42" stroke="${t("#E08A00")}" stroke-width="1.6" fill="none" stroke-linecap="round" stroke-linejoin="round"/></g>${sparks(60, 22, -35, "#FFE070")}${sparks(100, 22, 35, "#FFE070")}${sparks(80, 12, 0, "#FFE070")}` };
    case "calendar":
      return { defs: "", art: `<g data-part="gear"><g transform="rotate(8 112 50)"><rect x="90" y="30" width="44" height="40" rx="8" fill="${t("#CFC2FF")}" stroke="#FFFFFF" stroke-opacity=".7" stroke-width="1.6"/><rect x="90" y="30" width="44" height="12" rx="6" fill="${t("#8A6BFF")}"/><path d="M100 26V34M124 26V34" stroke="${t("#6A4BE0")}" stroke-width="4" stroke-linecap="round"/>${Array.from({ length: 6 }, (_, i) => `<rect x="${97 + (i % 3) * 12}" y="${48 + Math.floor(i / 3) * 10}" width="8" height="7" rx="2" fill="${t("#7A5BF0")}"/>`).join("")}</g></g>${sparks(144, 80, 62, "#7A9BFF")}` };
    case "magnifier":
      return { defs: "", art: `<g data-part="gear"><circle cx="118" cy="54" r="15" fill="${t("#CFE6FF")}" fill-opacity=".35" stroke="${t("#2F7BFF")}" stroke-width="5"/><path d="M129 65L142 80" stroke="${t("#2F7BFF")}" stroke-width="6" stroke-linecap="round"/><path d="M110 48C112 44 116 42 120 43" stroke="#FFFFFF" stroke-width="2.4" stroke-linecap="round" fill="none"/></g>${sparks(142, 108, 70, "#35E0D0")}` };
    case "headphones":
      return { defs: "", art: `<g data-part="gear"><path d="M34 92C30 56 54 38 80 38C106 38 130 56 126 92" fill="none" stroke="${t("#2B2B3A")}" stroke-width="7" stroke-linecap="round"/><rect x="22" y="84" width="16" height="30" rx="8" fill="${t("#FF9BE8")}" stroke="${t("#2B2B3A")}" stroke-width="3"/><rect x="122" y="84" width="16" height="30" rx="8" fill="${t("#FF9BE8")}" stroke="${t("#2B2B3A")}" stroke-width="3"/></g>${sparks(136, 52, 35, "#FF9BE8")}` };
    case "hearts":
    default: {
      const heart = (x: number, y: number, s: number, col: string) => `<path data-part="spark" d="M${x} ${y + 6 * s}C${x - 14 * s} ${y - 4 * s} ${x - 4 * s} ${y - 14 * s} ${x} ${y - 6 * s}C${x + 4 * s} ${y - 14 * s} ${x + 14 * s} ${y - 4 * s} ${x} ${y + 6 * s}Z" fill="${t(col)}"/>`;
      return { defs: "", art: `<g data-part="gear">${heart(26, 62, 1.2, "#FF4A90")}${heart(140, 74, 0.9, "#FF6FB0")}${heart(120, 36, 0.7, "#FF8AC4")}</g>` };
    }
  }
}

export function buildJelliesSvg(options: JelliesOptions = {}) {
  const jelly = resolveJelly(options);
  const motion = MOTIONS.includes(options.motion!) ? options.motion! : "auto";
  const palette = JELLY_PALETTES.includes(options.palette!) ? options.palette! : "natural";
  const tile = JELLY_TILES.includes(options.tile!) ? options.tile! : "none";
  const t = (hex: string) => jellyTint(hex, palette);
  const uid = `${P}-jl-${jelly.id}-${palette}`;
  const [top, bot, main] = [t(jelly.top), t(jelly.bot), t(jelly.colour)];
  const body = jelly.gear === "ears" ? BODY_EARS : BODY;
  const gear = drawGear(jelly.gear, uid, t, main);

  const defs =
    `<linearGradient id="${uid}g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${top}"/><stop offset="1" stop-color="${bot}"/></linearGradient>` +
    `<radialGradient id="${uid}h" cx="50%" cy="55%" r="50%"><stop offset=".5" stop-color="${main}" stop-opacity=".4"/><stop offset="1" stop-color="${main}" stop-opacity="0"/></radialGradient>` +
    `<radialGradient id="${uid}i" cx="50%" cy="100%" r="80%"><stop offset="0" stop-color="${shade(bot, 0.5)}" stop-opacity=".7"/><stop offset="1" stop-color="${bot}" stop-opacity="0"/></radialGradient>` +
    gear.defs;

  const eye = (x: number) => `<ellipse cx="${x}" cy="96" rx="6.8" ry="12.5" fill="#FFFFFF"/>`;
  const face = jelly.happy
    ? `<g data-part="look"><path d="M56 98Q66 84 76 98M84 98Q94 84 104 98" stroke="#FFFFFF" stroke-width="4.6" stroke-linecap="round" fill="none"/></g>`
    : `<g data-part="look"><g data-part="eye">${eye(64)}${eye(96)}</g></g>`;

  const jellyBody =
    `<g data-part="squish">` +
    `<path d="${body}" fill="none" stroke="${main}" stroke-opacity=".22" stroke-width="10" stroke-linejoin="round"/>` +
    `<path d="${body}" fill="url(#${uid}g)"/>` +
    `<path d="${body}" fill="url(#${uid}i)"/>` +
    `<path d="${body}" fill="none" stroke="#FFFFFF" stroke-opacity=".5" stroke-width="2" stroke-linejoin="round"/>` +
    `<ellipse cx="56" cy="68" rx="17" ry="9" transform="rotate(-28 56 68)" fill="#FFFFFF" fill-opacity=".42"/>` +
    `<circle cx="42" cy="86" r="3.4" fill="#FFFFFF" fill-opacity=".6"/>` +
    face +
    `</g>`;

  const art =
    `<circle cx="80" cy="96" r="70" fill="url(#${uid}h)"/>` +
    `<ellipse data-part="shadow" cx="80" cy="146" rx="42" ry="5" fill="#000000" opacity=".3"/>` +
    (gear.back ?? "") +
    `<g data-part="body">${jellyBody}${gear.art}</g>` +
    (gear.front ?? "");

  const tileFill = mix(main, "#000000", 0.84);
  const tileShape = {
    none: "",
    circle: `<circle cx="80" cy="80" r="76" fill="${tileFill}"/>`,
    squircle: `<rect x="6" y="6" width="148" height="148" rx="42" fill="${tileFill}"/>`,
    square: `<rect x="4" y="4" width="152" height="152" rx="30" fill="${tileFill}"/>`,
  }[tile];
  const placed = tile === "none" ? art : `<g transform="translate(80 84) scale(.78) translate(-80 -92)">${art}</g>`;

  const data = `data-${P}`;
  const dataAttributes: Record<string, string> = {
    [data]: "jellies",
    [`${data}-jelly`]: jelly.id,
    [`${data}-motion`]: motion,
    [`${data}-phase`]: String(hashSeed(`${jelly.seed}::${jelly.id}::phase`) % 6),
  };
  const titleText = typeof options.title === "string" ? options.title.trim() || undefined : options.title === true ? options.name?.trim() || jelly.name : undefined;
  return { jelly, viewBox: "0 0 160 160", motion, dataAttributes, innerMarkup: `<defs>${defs}</defs>${tileShape}${placed}`, titleText };
}

/** The rules for Jellies: a breathing squish, blinking and looking, a bobbing accessory, and a jump on hover. */
export function buildJelliesStylesheet({ motions = ["auto", "hover", "always"] }: { motions?: readonly AvatarMotion[] } = {}): string {
  const R = `[data-${P}="jellies"]`;
  const part = (n: string) => `[data-part="${n}"]`;
  const motion = (m: string) => `[data-${P}-motion="${m}"]`;
  const css =
    `${R}{overflow:visible;-webkit-tap-highlight-color:transparent}` +
    `${R} [data-part]{transform-box:fill-box;transform-origin:center}` +
    `${R} ${part("body")}{transform-box:view-box;transform-origin:80px 140px}` +
    `${R} ${part("squish")}{transform-box:view-box;transform-origin:80px 140px}` +
    // An interactive jelly looks toward the pointer, and its body leans a little: the tracker writes -1 to 1.
    `${R} ${part("look")}{translate:calc(var(--${P}-nx,0)*7px) calc(var(--${P}-ny,0)*4px)}` +
    `${R} ${part("body")}{translate:calc(var(--${P}-nx,0)*2px) 0}` +
    `${R}[data-${P}-interactive]{cursor:pointer}` +
    [0, 1, 2, 3, 4, 5].map((i) => `${R}[data-${P}-phase="${i}"]{--${P}-jl:-${(i * 0.7).toFixed(1)}s}`).join("");

  const looping = (s: string) => {
    const delay = `animation-delay:var(--${P}-jl,0s)`;
    return (
      `${s} ${part("squish")}{animation:${P}-jl-breathe 3.4s ease-in-out infinite;${delay}}` +
      `${s} ${part("eye")}{animation:${P}-jl-blink 4.8s ease-in-out infinite;${delay}}` +
      `${s} ${part("gear")}{animation:${P}-jl-bob 2.8s ease-in-out infinite;${delay}}` +
      `${s} ${part("spark")}{animation:${P}-jl-spark 1.8s ease-in-out infinite;${delay}}` +
      `${s} ${part("orbit")}{animation:${P}-jl-orbit 6s linear infinite}` +
      `${s} ${part("shadow")}{animation:${P}-jl-shadow 3.4s ease-in-out infinite;${delay}}`
    );
  };
  const reacting = (s: string) =>
    `${s}:is(:hover,:focus-visible) ${part("body")}{animation:${P}-jl-jump .8s ease-in-out infinite}` +
    `${s}[data-${P}-pop][data-${P}-pop] ${part("body")}{animation:${P}-jl-pop .6s ease-out}`;

  const scoped: string[] = [];
  if (motions.includes("auto") || motions.includes("hover")) {
    const loops = [motions.includes("auto") && motion("auto"), motions.includes("hover") && `${motion("hover")}:is(:hover,:focus-visible)`].filter(Boolean).join(",");
    const reacts = [motions.includes("auto") && motion("auto"), motions.includes("hover") && motion("hover")].filter(Boolean).join(",");
    scoped.push(`@media (prefers-reduced-motion:no-preference){${looping(`${R}:is(${loops})`)}${reacting(`${R}:is(${reacts})`)}}`);
  }
  if (motions.includes("always")) scoped.push(looping(`${R}${motion("always")}`) + reacting(`${R}${motion("always")}`));
  if (!scoped.length) return css;
  return (
    css + scoped.join("") +
    `@keyframes ${P}-jl-breathe{0%,100%{transform:scale(1,1)}50%{transform:scale(1.04,.95)}}` +
    `@keyframes ${P}-jl-blink{0%,92%,100%{transform:scaleY(1)}96%{transform:scaleY(.1)}}` +
    `@keyframes ${P}-jl-bob{0%,100%{transform:translateY(0) rotate(0)}50%{transform:translateY(-3px) rotate(2deg)}}` +
    `@keyframes ${P}-jl-spark{0%,100%{opacity:.35;transform:scale(.85)}50%{opacity:1;transform:scale(1.1)}}` +
    `@keyframes ${P}-jl-orbit{to{stroke-dashoffset:-230}}` +
    `@keyframes ${P}-jl-shadow{0%,100%{transform:scaleX(1)}50%{transform:scaleX(.92)}}` +
    `@keyframes ${P}-jl-jump{0%,100%{transform:translateY(0) scale(1,1)}20%{transform:translateY(2px) scale(1.08,.9)}50%{transform:translateY(-16px) scale(.94,1.08)}78%{transform:translateY(0) scale(1.06,.94)}}` +
    `@keyframes ${P}-jl-pop{0%{transform:scale(1)}30%{transform:translateY(-14px) scale(.92,1.1)}60%{transform:translateY(2px) scale(1.1,.9)}100%{transform:scale(1)}}`
  );
}
export const jelliesCssForMotion = (motion: AvatarMotion): string => buildJelliesStylesheet({ motions: motion === "off" ? [] : [motion] });

/** A jelly as an SVG string. */
export function renderJelliesSvg({ size = 40, embedStyles = true, nonce, ...options }: RenderJelliesOptions = {}): string {
  const built = buildJelliesSvg(options);
  const sized = escapeXml(String(size));
  const label = built.titleText ? escapeXml(built.titleText) : "";
  const a11y = label ? ` role="img" aria-label="${label}"` : ' aria-hidden="true"';
  const data = Object.entries(built.dataAttributes).map(([k, v]) => ` ${k}="${v}"`).join("");
  const style = embedStyles ? `<style${nonce ? ` nonce="${escapeXml(nonce)}"` : ""}>${jelliesCssForMotion(built.motion)}</style>` : "";
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${built.viewBox}" width="${sized}" height="${sized}" fill="none"${a11y}${data}>${label ? `<title>${label}</title>` : ""}${style}${built.innerMarkup}</svg>`;
}
