/**
 * Presence: sixteen faces for people at work. Each one is a round, softly lit badge with an expression for
 * how the day is going (focused, in flow, in a meeting, shipped, stuck, away) and a small status badge cut
 * into its corner, the way chat apps mark who is around. Plain SVG and CSS: no script, no client component.
 */
import { BRAND } from "../brand.js";
import { escapeXml } from "./color.js";
import { SILHOUETTES } from "../generated/presence.js";
import { hashSeed, rendezvous } from "./hash.js";
import type { AvatarMotion } from "./types.js";

const P = BRAND.prefix;
const INK = "#17141F";
const MOTIONS: readonly AvatarMotion[] = ["auto", "hover", "always", "off"];

const GLYPHS = {
  dot: `<circle r="5"/>`,
  minus: `<rect x="-8.5" y="-2.5" width="17" height="5" rx="2.5"/>`,
  check: `<path d="M-8 1L-2.5 6.5L8.5 -6" fill="none" stroke="#fff" stroke-width="4.4" stroke-linecap="round" stroke-linejoin="round"/>`,
  moon: `<path d="M3 -9A10 10 0 1 0 9 4A8 8 0 0 1 3 -9Z"/>`,
  bell: `<path d="M-7 3V-2A7 7 0 0 1 7 -2V3L9 5.5H-9Z"/><circle cy="9" r="2.4"/>`,
  clock: `<circle r="8.6" fill="none" stroke="#fff" stroke-width="3"/><path d="M0 -4.5V0.5L3.8 2.6" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>`,
  star: `<path d="M0 -10L2.9 -3.4L10 -3L4.5 1.8L6.2 8.8L0 5L-6.2 8.8L-4.5 1.8L-10 -3L-2.9 -3.4Z"/>`,
  dots: `<circle cx="-7" r="2.9"/><circle r="2.9"/><circle cx="7" r="2.9"/>`,
  question: `<path d="M-4.6 -4.2a4.6 4.6 0 1 1 6.6 4.1C0.6 0.6 0 1.6 0 3.4" fill="none" stroke="#fff" stroke-width="3.6" stroke-linecap="round"/><circle cy="8.6" r="2.3"/>`,
  exclaim: `<rect x="-2.3" y="-10" width="4.6" height="12.5" rx="2.3"/><circle cy="7" r="2.7"/>`,
  heart: `<path d="M0 8.5C-13 0.5 -8.5 -9 0 -4C8.5 -9 13 0.5 0 8.5Z"/>`,
} as const;
type Glyph = keyof typeof GLYPHS;

const eye = (x: number, y: number, ry = 8.5, rx = 6) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${INK}"/>`;
const stroke = (d: string, width = 4.6, colour = INK) => `<path d="${d}" fill="none" stroke="${colour}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round"/>`;
const happyEye = (x: number, y = 72) => stroke(`M${x - 8} ${y + 4}Q${x} ${y - 9} ${x + 8} ${y + 4}`);
const sleepEye = (x: number, y = 72) => stroke(`M${x - 8} ${y - 1}Q${x} ${y + 8} ${x + 8} ${y - 1}`);
const shine = (x: number, y: number, r = 2.5) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff"/>`;
const L = 58;
const R = 102;

interface Draft {
  id: string;
  colour: string;
  badge: { colour: string; glyph: Glyph };
  /** Where the features sit on the body: centre x, centre y and scale. */
  place: [number, number, number];
  /** Features that blink. */
  eyes?: string;
  /** Everything else the face does. */
  face: string;
  /** Drawn on the body, under the features. */
  below?: (c: Tones) => string;
  /** Props around the character, drawn over everything but the badge. */
  props?: (c: Tones) => string;
}

interface Tones { base: string; dark: string; light: string }

const sparkle = (x: number, y: number, r: number, fill: string) => `<path d="M${x} ${y - r}L${x + r * 0.28} ${y - r * 0.28}L${x + r} ${y}L${x + r * 0.28} ${y + r * 0.28}L${x} ${y + r}L${x - r * 0.28} ${y + r * 0.28}L${x - r} ${y}L${x - r * 0.28} ${y - r * 0.28}Z" fill="${fill}"/>`;

const DRAFTS: Draft[] = [
  { id: "focus", colour: "#7F8CFF", badge: { colour: "#EF4444", glyph: "minus" }, place: [80, 94, 0.82],
    eyes: eye(L, 73, 7.5, 5.5) + eye(R, 73, 7.5, 5.5), face: stroke("M46 57L68 60") + stroke("M92 60L114 57") + stroke("M70 103H90"),
    below: (c) => `<rect x="36" y="62" width="88" height="5" rx="2.5" fill="${c.dark}" fill-opacity=".35"/><rect x="36" y="128" width="88" height="5" rx="2.5" fill="${c.dark}" fill-opacity=".35"/>` },
  { id: "flow", colour: "#9B82FF", badge: { colour: "#22C55E", glyph: "dot" }, place: [80, 88, 0.84],
    face: sleepEye(L) + sleepEye(R) + stroke("M68 100Q80 110 92 100"),
    props: () => stroke("M27 80A53 52 0 0 1 133 80", 6.5) },
  { id: "think", colour: "#FFD54F", badge: { colour: "#3B82F6", glyph: "dots" }, place: [80, 72, 0.9],
    eyes: eye(L + 3, 69) + eye(R + 3, 69), face: stroke("M46 56L68 57") + stroke("M92 49Q104 42 116 51") + stroke("M70 104Q80 99 93 104"),
    props: (c) => `<g data-part="confetti" stroke="${c.dark}" stroke-width="4.4" stroke-linecap="round"><path d="M80 7V-1"/><path d="M42 20L36 14"/><path d="M118 20L124 14"/><path d="M20 52L12 49"/><path d="M140 52L148 49"/></g>` },
  { id: "meeting", colour: "#2DD4BF", badge: { colour: "#EF4444", glyph: "minus" }, place: [80, 72, 0.92],
    eyes: eye(L, 72) + eye(R, 72), face: stroke("M68 100Q80 108 92 100") },
  { id: "review", colour: "#F6F3EA", badge: { colour: "#F59E0B", glyph: "clock" }, place: [76, 84, 0.84],
    eyes: `<circle cx="${L + 2}" cy="73" r="3.6" fill="${INK}"/><circle cx="${R + 2}" cy="73" r="3.6" fill="${INK}"/>`,
    face: `<circle cx="${L}" cy="72" r="14.5" fill="#fff" fill-opacity=".5" stroke="${INK}" stroke-width="4"/><circle cx="${R}" cy="72" r="14.5" fill="#fff" fill-opacity=".5" stroke="${INK}" stroke-width="4"/>` +
      stroke("M72 70Q80 65 88 70", 4) + stroke("M43 70L30 66", 4) + stroke("M117 70L130 66", 4) + stroke("M70 104Q80 100 91 102"),
    below: (c) => `<g stroke="${c.dark}" stroke-width="3.4" stroke-linecap="round" stroke-opacity=".5"><path d="M44 122H78"/><path d="M44 131H66"/></g>` },
  { id: "approve", colour: "#4ADE80", badge: { colour: "#16A34A", glyph: "check" }, place: [80, 80, 0.88],
    face: happyEye(L) + happyEye(R) + stroke("M62 98Q80 119 98 98"),
    below: (c) => `<circle cx="80" cy="80" r="41" fill="none" stroke="${c.light}" stroke-width="3" stroke-dasharray="1 6" stroke-linecap="round" stroke-opacity=".8"/>` },
  { id: "ship", colour: "#FF7A66", badge: { colour: "#FACC15", glyph: "star" }, place: [80, 84, 0.74],
    face: happyEye(L, 74) + happyEye(R, 74) + `<path d="M63 97Q80 126 97 97Z" fill="${INK}"/><path d="M72 110Q80 104 88 110Q80 117 72 110Z" fill="#FF93A6"/>`,
    below: (c) => `<path d="M48 52Q80 38 112 52" fill="none" stroke="${c.light}" stroke-width="5" stroke-linecap="round" stroke-opacity=".6"/>`,
    props: () => `<path d="M66 128Q80 164 94 128Z" fill="#FFC247"/><path d="M73 128Q80 150 87 128Z" fill="#FF7A2F"/><g data-part="confetti">${sparkle(24, 44, 7, "#fff")}${sparkle(136, 36, 5, "#FFE27A")}${sparkle(20, 96, 4, "#FFE27A")}${sparkle(142, 80, 4.4, "#fff")}</g>` },
  { id: "stuck", colour: "#B4C0D6", badge: { colour: "#DC2626", glyph: "exclaim" }, place: [82, 88, 0.78],
    eyes: eye(L, 75, 7, 5.2) + eye(R, 75, 7, 5.2), face: stroke("M46 61L68 53") + stroke("M92 53L114 61") + stroke("M63 106q4.5 -6 9 0t9 0t9 0t8 0"),
    props: () => `<g data-part="sweat" fill="#6CB6FF"><path d="M44 128q-6 10 0 14q6 -4 0 -14Z"/><path d="M70 134q-6 10 0 14q6 -4 0 -14Z"/><path d="M96 126q-6 10 0 14q6 -4 0 -14Z"/></g>` },
  { id: "deadline", colour: "#FF6B6B", badge: { colour: "#EF4444", glyph: "clock" }, place: [80, 92, 0.78],
    eyes: `<circle cx="${L}" cy="71" r="11.5" fill="#fff" stroke="${INK}" stroke-width="3.6"/><circle cx="${R}" cy="71" r="11.5" fill="#fff" stroke="${INK}" stroke-width="3.6"/><circle cx="${L}" cy="72" r="3.8" fill="${INK}"/><circle cx="${R}" cy="72" r="3.8" fill="${INK}"/>`,
    face: stroke("M45 53Q57 46 69 50") + stroke("M91 50Q103 46 115 53") +
      `<rect x="63" y="97" width="34" height="14" rx="5" fill="#fff" stroke="${INK}" stroke-width="3.6"/>` + stroke("M72 97V111M80 97V111M88 97V111", 2.4),
    below: (c) => `<circle cx="80" cy="88" r="42" fill="#FFF3EA"/><circle cx="80" cy="88" r="42" fill="none" stroke="${c.dark}" stroke-width="2.5" stroke-opacity=".4"/>` +
      Array.from({ length: 12 }, (_, i) => { const a = (i / 12) * Math.PI * 2; const r1 = i % 3 ? 37 : 34; return `<path d="M${(80 + Math.cos(a) * r1).toFixed(1)} ${(88 + Math.sin(a) * r1).toFixed(1)}L${(80 + Math.cos(a) * 40.5).toFixed(1)} ${(88 + Math.sin(a) * 40.5).toFixed(1)}" stroke="${c.dark}" stroke-width="${i % 3 ? 2 : 3.4}" stroke-linecap="round"/>`; }).join("") },
  { id: "coffee", colour: "#8EC5FF", badge: { colour: "#F59E0B", glyph: "clock" }, place: [68, 94, 0.84],
    eyes: `<path d="M49 71H67A9 9 0 0 1 49 71Z" fill="${INK}"/><path d="M93 71H111A9 9 0 0 1 93 71Z" fill="${INK}"/>`,
    face: stroke("M47 70H69", 4.4) + stroke("M91 70H113", 4.4) + stroke("M68 101Q80 109 92 101"),
    props: (c) => `<g data-part="steam" fill="none" stroke="${c.base}" stroke-width="4.4" stroke-linecap="round"><path d="M50 36q-6 -7 0 -14t0 -13"/><path d="M68 36q-6 -7 0 -14t0 -13"/><path d="M86 36q-6 -7 0 -14t0 -13"/></g>` },
  { id: "away", colour: "#8FA0D6", badge: { colour: "#F59E0B", glyph: "moon" }, place: [68, 92, 0.82],
    face: stroke(`M${L - 8} 73h16`) + stroke(`M${R - 8} 73h16`) + stroke("M74 103H86"),
    props: (c) => `<g data-part="zzz" fill="none" stroke="${c.dark}" stroke-linecap="round" stroke-linejoin="round" stroke-width="4"><path d="M106 40h13l-13 14h13"/><path d="M126 22h8l-8 9h8" stroke-width="3.2"/></g><g data-part="confetti">${sparkle(138, 64, 6, "#FFE27A")}${sparkle(100, 18, 4.4, "#FFE27A")}</g>` },
  { id: "oncall", colour: "#FFB020", badge: { colour: "#EF4444", glyph: "bell" }, place: [80, 86, 0.82],
    eyes: `<ellipse cx="${L}" cy="72" rx="7.5" ry="10" fill="${INK}"/><ellipse cx="${R}" cy="72" rx="7.5" ry="10" fill="${INK}"/>${shine(L + 2.4, 67.5)}${shine(R + 2.4, 67.5)}`,
    face: stroke("M46 53Q57 47 68 53") + stroke("M92 53Q103 47 114 53") + `<ellipse cx="80" cy="104" rx="7" ry="9" fill="${INK}"/>`,
    props: (c) => `<g data-part="confetti" fill="none" stroke="${c.dark}" stroke-width="4.4" stroke-linecap="round"><path d="M22 54q-9 14 0 28"/><path d="M11 48q-14 20 0 40"/><path d="M138 54q9 14 0 28"/><path d="M149 48q14 20 0 40"/></g>` },
  { id: "curious", colour: "#E8845A", badge: { colour: "#22C55E", glyph: "dot" }, place: [80, 117, 0.56],
    eyes: `<ellipse cx="${L}" cy="72" rx="7" ry="9.5" fill="${INK}"/><ellipse cx="${R}" cy="72" rx="7" ry="9.5" fill="${INK}"/>${shine(L + 2, 68)}${shine(R + 2, 68)}`,
    face: stroke("M46 58L68 58") + stroke("M92 51Q104 43 116 52") + stroke("M72 102Q80 108 88 102") },
  { id: "thanks", colour: "#FF86B5", badge: { colour: "#EC4899", glyph: "heart" }, place: [80, 78, 0.9],
    face: sleepEye(L) + sleepEye(R) + `<ellipse cx="42" cy="90" rx="9.5" ry="5.8" fill="#FF3D7F" fill-opacity=".38"/><ellipse cx="118" cy="90" rx="9.5" ry="5.8" fill="#FF3D7F" fill-opacity=".38"/>` + stroke("M66 98Q80 112 94 98") },
  { id: "unsure", colour: "#BEE15A", badge: { colour: "#F59E0B", glyph: "question" }, place: [80, 90, 0.86],
    eyes: eye(L, 73) + eye(R, 73), face: stroke("M46 53Q57 46 68 53") + stroke("M92 60L114 55") + stroke("M67 105Q75 98 83 103T97 101") },
  { id: "done", colour: "#FFC24B", badge: { colour: "#6366F1", glyph: "moon" }, place: [80, 84, 0.8],
    face: `<rect x="42" y="59" width="31" height="23" rx="9.5" fill="${INK}"/><rect x="87" y="59" width="31" height="23" rx="9.5" fill="${INK}"/>` + stroke("M73 65H87", 4) +
      stroke("M48 66L56 64", 2.6, "#fff") + stroke("M93 66L101 64", 2.6, "#fff") + stroke("M68 102Q80 110 94 98") },
];

export interface Face extends Draft {
  name: string;
  /** What it says about the person. */
  meaning: string;
  path: string;
  parts: readonly { layer: string; fill: string; path: string }[];
}

export const PRESENCE: readonly Face[] = DRAFTS.map((draft) => {
  const art = SILHOUETTES.find((s) => s.id === draft.id)!;
  return { ...draft, name: art.name, meaning: art.meaning, path: art.path, parts: art.parts };
});

export type PresenceId = (typeof PRESENCE)[number]["id"];

export interface PresenceOptions {
  /** Seed: the same name always gives the same face. */
  name?: string;
  /** Pin one: "presence/focus" or "focus". */
  avatar?: `presence/${string}` | (string & {});
  motion?: AvatarMotion;
  /** Draw the status badge in the corner. On by default. */
  badge?: boolean;
  /** Accessible name; `true` uses the name or the face's. */
  title?: boolean | string;
  idPrefix?: string;
}

export interface RenderPresenceOptions extends PresenceOptions {
  size?: number | string;
  /** Set false for strict CSP and load styles/presence.css instead. */
  embedStyles?: boolean;
  nonce?: string;
}

const lift = (hex: string, amount: number) => {
  const c = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  return `#${c.map((v) => Math.round(v + (255 - v) * amount).toString(16).padStart(2, "0")).join("")}`;
};
const sink = (hex: string, amount: number) => {
  const c = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  return `#${c.map((v) => Math.round(v * (1 - amount)).toString(16).padStart(2, "0")).join("")}`;
};

export function resolvePresence({ name, avatar }: PresenceOptions = {}) {
  const wanted = avatar?.trim().toLowerCase().replace("presence/", "");
  const pinned = PRESENCE.find((face) => face.id === wanted);
  const seed = name?.trim() || BRAND.name;
  const face = pinned ?? PRESENCE.find((f) => f.id === rendezvous(seed, "presence", Object.fromEntries(PRESENCE.map((f) => [f.id, 1]))))!;
  return { ...face, seed };
}

export function buildPresenceSvg(options: PresenceOptions = {}) {
  const face = resolvePresence(options);
  // These arrive from URLs and HTML attributes, so never trust the declared types.
  const motion = MOTIONS.includes(options.motion!) ? options.motion! : "auto";
  const badge = options.badge !== false;
  const uid = options.idPrefix?.replace(/[^a-zA-Z0-9_-]/g, "") || `${P}-${hashSeed(`${face.id}|${badge}`).toString(36)}`;
  const glyph = GLYPHS[face.badge.glyph];
  const tones: Tones = { base: face.colour, dark: sink(face.colour, 0.24), light: lift(face.colour, 0.4) };
  const fillOf = (fill: string) => (fill === "base" ? tones.base : fill === "dark" ? tones.dark : fill === "light" ? tones.light : fill === "ink" ? INK : fill);
  const layer = (name: "under" | "over") => face.parts.filter((part) => part.layer === name).map((part) => `<path d="${part.path}" fill="${fillOf(part.fill)}" fill-rule="evenodd"/>`).join("");
  const [fx, fy, fs] = face.place;

  const defs =
    `<radialGradient id="${uid}-lit" cx=".3" cy=".22" r="1"><stop offset="0" stop-color="${lift(face.colour, 0.38)}"/><stop offset=".5" stop-color="${face.colour}"/><stop offset="1" stop-color="${sink(face.colour, 0.14)}"/></radialGradient>` +
    `<linearGradient id="${uid}-sheen" x1="0" y1="0" x2=".7" y2=".8"><stop offset="0" stop-color="#fff" stop-opacity=".42"/><stop offset=".45" stop-color="#fff" stop-opacity="0"/></linearGradient>` +
    (badge ? `<mask id="${uid}-cut" maskUnits="userSpaceOnUse" x="-20" y="-20" width="200" height="200"><rect x="-20" y="-20" width="200" height="200" fill="#fff"/><circle cx="126" cy="126" r="27" fill="#000"/></mask>` : "");
  const body =
    `<g data-part="under">${layer("under")}</g>` +
    `<path d="${face.path}" fill="url(#${uid}-lit)" fill-rule="evenodd"/><path d="${face.path}" fill="url(#${uid}-sheen)" fill-rule="evenodd"/>` +
    `<path d="${face.path}" fill="none" stroke="${tones.dark}" stroke-opacity=".55" stroke-width="2.2" stroke-linejoin="round"/>` +
    `${layer("over")}${face.below ? face.below(tones) : ""}` +
    `<g data-part="features" transform="translate(${fx} ${fy}) scale(${fs}) translate(-80 -80)">${face.eyes ? `<g data-part="eyes">${face.eyes}</g>` : ""}${face.face}</g>` +
    `${face.props ? face.props(tones) : ""}`;
  const badgeMarkup = badge ? `<g transform="translate(126 126)"><g data-part="badge"><circle r="21" fill="${face.badge.colour}"/><g fill="#fff">${glyph}</g></g></g>` : "";

  const data = `data-${P}`;
  const dataAttributes: Record<string, string> = {
    [data]: "presence",
    [`${data}-presence`]: face.id,
    [`${data}-motion`]: motion,
    [`${data}-phase`]: String(hashSeed(`${face.seed}::${face.id}::phase`) % 6),
  };
  const titleText = typeof options.title === "string" ? options.title.trim() || undefined : options.title === true ? options.name?.trim() || face.name : undefined;
  const innerMarkup = `<defs>${defs}</defs><g${badge ? ` mask="url(#${uid}-cut)"` : ""}><g data-part="face">${body}</g></g>${badgeMarkup}`;
  return { face, viewBox: "0 0 160 160", motion, dataAttributes, innerMarkup, titleText };
}

/** What each character does when it is hovered. */
const HOVER: Record<string, { origin: string; timing: string; frames: string }> = {
  // The hanger swings from its hole.
  focus: { origin: "80px 38px", timing: "1.3s ease-in-out infinite", frames: "0%,100%{transform:rotate(0)}20%{transform:rotate(10deg)}45%{transform:rotate(-8deg)}70%{transform:rotate(4deg)}" },
  // Head bobbing to the music.
  flow: { origin: "80px 130px", timing: ".8s ease-in-out infinite", frames: "0%,100%{transform:rotate(0) translateY(0)}25%{transform:rotate(-6deg) translateY(-4px)}50%{transform:translateY(0)}75%{transform:rotate(6deg) translateY(-4px)}" },
  // The bulb comes on.
  think: { origin: "80px 120px", timing: "1s ease-in-out infinite", frames: "0%,100%{transform:scale(1);filter:brightness(1)}50%{transform:scale(1.07);filter:brightness(1.2) drop-shadow(0 0 7px rgba(255,214,80,.95))}" },
  // The bubble pops and settles.
  meeting: { origin: "50px 134px", timing: "1.1s ease-in-out infinite", frames: "0%{transform:scale(1)}14%{transform:scale(1.13,.88)}32%{transform:scale(.94,1.09)}50%{transform:scale(1.03,.98)}64%,100%{transform:scale(1)}" },
  // The page flutters.
  review: { origin: "78px 144px", timing: "1.1s ease-in-out infinite", frames: "0%,100%{transform:rotate(0)}25%{transform:rotate(-5deg) translateY(-3px)}75%{transform:rotate(4deg)}" },
  // A stamp pressed down.
  approve: { origin: "80px 80px", timing: "1.2s cubic-bezier(.3,1.5,.5,1) infinite", frames: "0%{transform:scale(1) rotate(0)}30%{transform:scale(1.14) rotate(-9deg)}55%{transform:scale(.9) rotate(5deg)}80%{transform:scale(1.03) rotate(0)}100%{transform:scale(1)}" },
  // Lift off, then land.
  ship: { origin: "80px 140px", timing: "1.5s ease-in-out infinite", frames: "0%{transform:translateY(0) scale(1,1)}25%{transform:translateY(5px) scale(1.04,.95)}55%{transform:translateY(-30px) scale(.96,1.06)}78%{transform:translateY(-30px)}100%{transform:translateY(0)}" },
  // Shivering.
  stuck: { origin: "80px 90px", timing: ".45s linear infinite", frames: "0%,100%{transform:translateX(0)}20%{transform:translateX(-4px)}40%{transform:translateX(4px)}60%{transform:translateX(-3px)}80%{transform:translateX(3px)}" },
  // Ringing.
  deadline: { origin: "80px 140px", timing: ".7s linear infinite", frames: "0%,60%,100%{transform:rotate(0)}8%{transform:rotate(-9deg)}16%{transform:rotate(9deg)}24%{transform:rotate(-8deg)}32%{transform:rotate(8deg)}40%{transform:rotate(-5deg)}48%{transform:rotate(4deg)}" },
  // A sip.
  coffee: { origin: "70px 140px", timing: "1.6s ease-in-out infinite", frames: "0%,100%{transform:rotate(0) translateY(0)}35%,65%{transform:rotate(-10deg) translateY(-3px)}" },
  // Rocking itself to sleep.
  away: { origin: "80px 140px", timing: "2.2s ease-in-out infinite", frames: "0%,100%{transform:rotate(-5deg)}50%{transform:rotate(5deg)}" },
  // The bell swings from its top.
  oncall: { origin: "80px 22px", timing: "1.1s ease-in-out infinite", frames: "0%,100%{transform:rotate(0)}18%{transform:rotate(15deg)}38%{transform:rotate(-13deg)}58%{transform:rotate(8deg)}78%{transform:rotate(-4deg)}" },
  // The seedling shoots up.
  curious: { origin: "80px 142px", timing: "1.2s cubic-bezier(.3,1.5,.5,1) infinite", frames: "0%,100%{transform:scale(1,1)}38%{transform:scale(.97,1.2)}70%{transform:scale(1.03,1.06)}" },
  // A heartbeat.
  thanks: { origin: "80px 120px", timing: "1.1s ease-in-out infinite", frames: "0%,100%{transform:scale(1)}14%{transform:scale(1.15)}28%{transform:scale(1)}42%{transform:scale(1.1)}70%{transform:scale(1)}" },
  // Cannot make up its mind.
  unsure: { origin: "80px 90px", timing: ".8s ease-in-out infinite", frames: "0%,100%{transform:rotate(0) translateX(0)}25%{transform:rotate(-8deg) translateX(-3px)}75%{transform:rotate(8deg) translateX(3px)}" },
  // The sun glows while its rays turn.
  done: { origin: "80px 82px", timing: "1.6s ease-in-out infinite", frames: "0%,100%{transform:scale(1);filter:brightness(1)}50%{transform:scale(1.05);filter:brightness(1.12)}" },
};

/** The rules for Presence faces: blinking, a lift on hover, and a little life in the props. */
export function buildPresenceStylesheet({ motions = ["auto", "hover", "always"] }: { motions?: readonly AvatarMotion[] } = {}): string {
  const R = `[data-${P}="presence"]`;
  const part = (name: string) => `[data-part="${name}"]`;
  const motion = (m: string) => `[data-${P}-motion="${m}"]`;
  const css =
    `${R}{overflow:visible;-webkit-tap-highlight-color:transparent}` +
    `${R} ${part("face")},${R} ${part("badge")}{transform-box:fill-box;transform-origin:50% 100%}` +
    `${R} ${part("badge")}{transform-origin:center}` +
    `${R} ${part("eyes")},${R} ${part("sweat")},${R} ${part("confetti")}{transform-box:fill-box;transform-origin:center}` +
    `${R} ${part("steam")},${R} ${part("zzz")}{transform-box:fill-box;transform-origin:center bottom}` +
    [0, 1, 2, 3, 4, 5].map((i) => `${R}[data-${P}-phase="${i}"]{--${P}-pr:-${(i * 0.9).toFixed(1)}s}`).join("");

  const looping = (s: string) =>
    `${s} ${part("eyes")}{animation:${P}-pr-blink 5.6s ease-in-out infinite;animation-delay:var(--${P}-pr,0s)}` +
    `${s} ${part("steam")}{animation:${P}-pr-rise 2.8s ease-in-out infinite}` +
    `${s} ${part("zzz")}{animation:${P}-pr-rise 3.4s ease-in-out infinite;animation-delay:var(--${P}-pr,0s)}` +
    `${s} ${part("confetti")}{animation:${P}-pr-twinkle 1.5s ease-in-out infinite}` +
    `${s} ${part("sweat")}{animation:${P}-pr-drip 2.6s ease-in infinite}`;
  // Each character reacts in its own way, to suit what it is. Origins are in the 160 by 160 drawing.
  const hover = (s: string) =>
    Object.entries(HOVER)
      .map(([id, { origin, timing, frames }]) => `${s}[data-${P}-presence="${id}"]:is(:hover,:focus-visible) ${part("face")}{transform-box:view-box;transform-origin:${origin};animation:${P}-hv-${id} ${timing}}`)
      .join("") +
    `${s}[data-${P}-presence="done"]:is(:hover,:focus-visible) ${part("under")}{transform-box:view-box;transform-origin:80px 82px;animation:${P}-hv-rays 4s linear infinite}`;
  const reacting = (s: string) => hover(s) + `${s}:is(:hover,:focus-visible) ${part("badge")}{animation:${P}-pr-pop .5s ease-out}`;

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
    `@keyframes ${P}-pr-blink{0%,90%,100%{transform:scaleY(1)}95%{transform:scaleY(.08)}}` +
    `@keyframes ${P}-pr-rise{0%{opacity:0;transform:translateY(6px)}35%{opacity:.9}100%{opacity:0;transform:translateY(-8px)}}` +
    `@keyframes ${P}-pr-twinkle{50%{opacity:.4;transform:scale(.94) rotate(6deg)}}` +
    `@keyframes ${P}-pr-drip{0%,55%{transform:translateY(0);opacity:.92}100%{transform:translateY(10px);opacity:0}}` +
    `@keyframes ${P}-pr-pop{40%{transform:scale(1.22)}}` +
    `@keyframes ${P}-hv-rays{to{transform:rotate(360deg)}}` +
    Object.entries(HOVER).map(([id, { frames }]) => `@keyframes ${P}-hv-${id}{${frames}}`).join("")
  );
}

export const presenceCssForMotion = (motion: AvatarMotion): string => buildPresenceStylesheet({ motions: motion === "off" ? [] : [motion] });

/** A Presence face as an SVG string. */
export function renderPresenceSvg({ size = 40, embedStyles = true, nonce, ...options }: RenderPresenceOptions = {}): string {
  const built = buildPresenceSvg(options);
  const sized = escapeXml(String(size));
  const label = built.titleText ? escapeXml(built.titleText) : "";
  const a11y = label ? ` role="img" aria-label="${label}"` : ' aria-hidden="true"';
  const data = Object.entries(built.dataAttributes).map(([k, v]) => ` ${k}="${v}"`).join("");
  const style = embedStyles ? `<style${nonce ? ` nonce="${escapeXml(nonce)}"` : ""}>${presenceCssForMotion(built.motion)}</style>` : "";
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${built.viewBox}" width="${sized}" height="${sized}" fill="none"${a11y}${data}>${label ? `<title>${label}</title>` : ""}${style}${built.innerMarkup}</svg>`;
}
