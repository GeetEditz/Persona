/**
 * Moods: twenty flat, bold faces on round and rounded-square tiles. Each one is a feeling (starstruck, grumpy,
 * overthinking, no signal) and each one moves in its own way: eyes blink and look around, mouths talk, tears
 * fall, stars twinkle, and a hover gives the whole tile a reaction. Plain SVG and CSS: no script, no client
 * component, no filters, so it also works under a strict CSP.
 */
import { BRAND } from "../brand.js";
import { escapeXml } from "./color.js";
import { hashSeed, rendezvous } from "./hash.js";
import type { AvatarMotion } from "./types.js";

const P = BRAND.prefix;
const K = "#14121C";
const W = "#FFFFFF";
const MOTIONS: readonly AvatarMotion[] = ["auto", "hover", "always", "off"];

const stroke = (d: string, width = 6, colour = K) => `<path d="${d}" fill="none" stroke="${colour}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round"/>`;
const rect = (x: number, y: number, w: number, h: number, rx: number, fill: string) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${fill}"/>`;
/** A white eye with a pupil that can look about. */
const ball = (cx: number, cy: number, r: number, px = 0, py = 0, pr = r * 0.46, look = "look") =>
  `<g data-part="eye"><circle cx="${cx}" cy="${cy}" r="${r}" fill="${W}"/><g data-part="${look}"><circle cx="${cx + px}" cy="${cy + py}" r="${pr}" fill="${K}"/><circle cx="${cx + px - pr * 0.3}" cy="${cy + py - pr * 0.34}" r="${pr * 0.26}" fill="${W}"/></g></g>`;
/** A white square eye with a square pupil. */
const box = (x: number, y: number, w: number, h: number, rx: number, qx: number, qy: number, q: number) =>
  `<g data-part="eye">${rect(x, y, w, h, rx, W)}<g data-part="look">${rect(qx, qy, q, q, Math.min(3, q / 4), K)}</g></g>`;
const star5 = (cx: number, cy: number, R: number, r: number) =>
  `<path d="M${Array.from({ length: 10 }, (_, i) => { const a = ((-90 + i * 36) * Math.PI) / 180; const d = i % 2 ? r : R; return `${(cx + Math.cos(a) * d).toFixed(1)} ${(cy + Math.sin(a) * d).toFixed(1)}`; }).join("L")}Z" fill="${W}" stroke="${K}" stroke-width="3" stroke-linejoin="round"/>`;
const star4 = (cx: number, cy: number, R: number) =>
  `<path d="M${cx} ${cy - R}Q${cx} ${cy} ${cx + R} ${cy}Q${cx} ${cy} ${cx} ${cy + R}Q${cx} ${cy} ${cx - R} ${cy}Q${cx} ${cy} ${cx} ${cy - R}Z" fill="${W}"/>`;
const tongue = (cx: number, cy: number) => `<ellipse cx="${cx}" cy="${cy}" rx="15" ry="7.5" fill="#FF6F86"/>`;
const bigMouth = (top: number, bottom: number, half: number) =>
  `<g data-part="mouth"><path d="M${80 - half} ${top}H${80 + half}Q${80 + half - 6} ${bottom} 80 ${bottom}Q${80 - half + 6} ${bottom} ${80 - half} ${top}Z" fill="${K}"/>${rect(80 - half + 7, top + 1, (half - 7) * 2, 11, 4, W)}${tongue(80, bottom - 8)}</g>`;

type Shape = "circle" | "squircle" | "diamond" | "triangle" | "hexagon" | "pill" | "free" | "square";
type Hover = "bounce" | "shake" | "wobble" | "pulse" | "nod" | "float" | "squish" | "spinpop" | "slide" | "shiver";

interface Draft {
  id: string;
  name: string;
  /** Tiles are round and rounded; Shapes sit on diamonds, triangles, hexagons and pills. */
  set?: "tiles" | "shapes" | "critters" | "squares";
  shape: Shape;
  /** Moves and scales the face on its tile: across, down, size. */
  place?: [number, number, number];
  colour: string;
  hover: Hover;
  art: string;
}

const TILES: Draft[] = [
  { id: "spark", name: "Starstruck", shape: "circle", colour: "#F4553E", hover: "pulse",
    art: `<g data-part="spark">${star5(50, 62, 25, 11)}${rect(45, 57, 10, 10, 2, K)}</g><g data-part="spark">${star5(110, 62, 25, 11)}${rect(105, 57, 10, 10, 2, K)}</g>` + bigMouth(92, 132, 36) },
  { id: "grump", name: "Grumpy", shape: "squircle", colour: "#1FA5A3", hover: "shake",
    art: ball(55, 76, 18, 0, 4, 8) + ball(105, 76, 18, 0, 4, 8) + `<g data-part="brows">${stroke("M32 46L76 62", 10)}${stroke("M128 46L84 62", 10)}</g>` + stroke("M60 114Q80 98 100 114") },
  { id: "smug", name: "Smirk", shape: "circle", colour: "#F2BF2A", hover: "nod",
    art: ball(54, 78, 18, 4, 5, 8) + ball(106, 78, 18, 4, 5, 8) +
      `<g data-part="lid"><path d="M34.6 78.5A19.4 19.4 0 0 1 73.4 78.5Z" fill="#F2BF2A"/><path d="M86.6 78.5A19.4 19.4 0 0 1 125.4 78.5Z" fill="#F2BF2A"/></g>` + stroke("M35 78H73", 5) + stroke("M87 78H125", 5) +
      `<g data-part="brows">${stroke("M36 54H70", 5)}${stroke("M88 48Q106 38 126 50", 5)}</g>` + stroke("M54 108Q86 126 114 100") },
  { id: "dreamy", name: "Daydream", shape: "squircle", colour: "#8E6BD6", hover: "float",
    art: ball(55, 66, 19, 0, -8, 8, "orbit") + ball(105, 66, 19, 0, -8, 8, "orbit") + stroke("M66 106Q80 118 94 106") },
  { id: "awkward", name: "Awkward", shape: "circle", colour: "#4FC98A", hover: "slide",
    art: box(38, 44, 28, 48, 7, 44, 58, 14) + box(92, 58, 32, 28, 7, 98, 64, 13) + stroke("M62 114H98") },
  { id: "joy", name: "Joyful", shape: "squircle", colour: "#2F5BE0", hover: "bounce",
    art: `<g data-part="eye">${stroke("M36 70Q52 46 68 70", 7)}${stroke("M92 70Q108 46 124 70", 7)}</g>` + bigMouth(90, 136, 42) },
  { id: "cry", name: "Meltdown", shape: "circle", colour: "#E8338F", hover: "shiver",
    art: ball(54, 72, 17, 3, 5, 7) + ball(106, 72, 17, -3, 5, 7) + `<g data-part="brows">${stroke("M34 54L72 42", 7)}${stroke("M126 54L88 42", 7)}</g>` +
      `<path data-part="tear" d="M40 92q-8 13 0 19q8 -6 0 -19Z" fill="#7CD3FF"/>` + stroke("M52 118l9 -10l9 10l9 -10l9 10l9 -10l9 10", 5.5) },
  { id: "sneak", name: "Sneaky", shape: "squircle", colour: "#FF8D5C", hover: "slide",
    art: `<g data-part="eye">${rect(32, 60, 42, 18, 9, W)}${rect(86, 60, 42, 18, 9, W)}<g data-part="look"><circle cx="64" cy="69" r="7.5" fill="${K}"/><circle cx="118" cy="69" r="7.5" fill="${K}"/></g></g>` + stroke("M54 106Q74 124 100 100") },
  { id: "calm", name: "Calm", shape: "circle", colour: "#3CC6E8", hover: "float",
    art: `<g data-part="eye">${stroke("M36 66H72", 6)}${stroke("M88 66H124", 6)}</g><g data-part="mouth"><ellipse cx="80" cy="102" rx="8" ry="11" fill="${K}"/></g>` },
  { id: "frozen", name: "Brain freeze", shape: "squircle", colour: "#B7E04D", hover: "shake",
    art: `<g data-part="glitch">${box(34, 44, 38, 36, 8, 46, 54, 13)}${box(88, 44, 38, 36, 8, 100, 54, 13)}${Array.from({ length: 12 }, (_, i) => rect(46 + (i % 6) * 11.5, 100 + Math.floor(i / 6) * 11.5, 11.5, 11.5, 0, (i + Math.floor(i / 6)) % 2 ? W : K)).join("")}</g>` },
  { id: "goblin", name: "Chaotic", shape: "squircle", colour: "#F4A12E", hover: "wobble",
    art: box(28, 42, 46, 42, 9, 40, 52, 20) + box(90, 52, 30, 30, 7, 98, 60, 13) +
      `<g data-part="mouth"><path d="M34 96Q80 112 126 96L118 126Q80 142 42 126Z" fill="${K}"/>${stroke("M44 108l9 13l9 -13l9 13l9 -13l9 13l9 -13l9 13", 5, W)}</g>` },
  { id: "cool", name: "Cool", shape: "circle", colour: "#1B8F96", hover: "nod",
    art: `${rect(24, 56, 50, 32, 13, "#15131C")}${rect(86, 56, 50, 32, 13, "#15131C")}${stroke("M74 66H86", 6, "#15131C")}${stroke("M24 64L14 58", 5, "#15131C")}${stroke("M136 64L146 58", 5, "#15131C")}` +
      `<path data-part="glint" d="M32 64H48L38 80H32Z" fill="${W}" opacity=".3"/><path data-part="glint" d="M94 64H110L100 80H94Z" fill="${W}" opacity=".3"/>` + stroke("M60 110Q80 124 100 110") },
  { id: "think", name: "Overthinking", shape: "squircle", colour: "#9370DB", hover: "spinpop",
    art: [54, 106].map((cx, i) => `<g data-part="spin" data-dir="${i}"><rect x="${cx - 19}" y="${61 - 19}" width="38" height="38" rx="8" fill="none" stroke="${W}" stroke-width="5"/><rect x="${cx - 10}" y="${61 - 10}" width="20" height="20" rx="4" fill="none" stroke="${W}" stroke-width="5"/><rect x="${cx - 4}" y="${61 - 4}" width="8" height="8" rx="2" fill="${W}"/></g>`).join("") +
      stroke("M50 108q7 -9 15 0t15 0t15 0t15 0", 5.5, W) },
  { id: "rage", name: "Furious", shape: "circle", colour: "#E9452F", hover: "shake",
    art: ball(56, 78, 14, 0, 2, 7) + ball(104, 78, 14, 0, 2, 7) + `<g data-part="brows">${stroke("M30 44L76 66", 11)}${stroke("M130 44L84 66", 11)}</g>` +
      `<g data-part="mouth">${rect(44, 98, 72, 32, 11, K)}${rect(49, 103, 62, 22, 7, W)}${stroke("M65 103V125M80 103V125M95 103V125M49 114H111", 3.5)}</g>` },
  { id: "sleepy", name: "Sleepy", shape: "squircle", colour: "#66C08F", hover: "nod",
    art: ball(54, 74, 18, 0, 8, 8) + ball(106, 74, 18, 0, 8, 8) +
      `<g data-part="lid"><path d="M34.6 74.5A19.4 19.4 0 0 1 73.4 74.5Z" fill="#66C08F"/><path d="M86.6 74.5A19.4 19.4 0 0 1 125.4 74.5Z" fill="#66C08F"/></g>` + stroke("M35 74H73", 5) + stroke("M87 74H125", 5) +
      stroke("M38 96Q54 104 70 96", 4, "#3E9568") + stroke("M90 96Q106 104 122 96", 4, "#3E9568") +
      `<g data-part="mouth"><ellipse cx="80" cy="114" rx="7" ry="9" fill="${K}"/></g>` },
  { id: "yikes", name: "Yikes", shape: "circle", colour: "#2F6AE0", hover: "shiver",
    art: `<g data-part="eye">${rect(34, 44, 40, 38, 12, W)}${rect(86, 44, 40, 38, 12, W)}<g data-part="tremble"><circle cx="54" cy="63" r="6.5" fill="${K}"/><circle cx="106" cy="63" r="6.5" fill="${K}"/></g></g>` +
      `<g data-part="mouth">${rect(42, 96, 76, 32, 12, W)}<rect x="42" y="96" width="76" height="32" rx="12" fill="none" stroke="${K}" stroke-width="5"/>${stroke("M61 98V126M80 98V126M99 98V126M44 112H116", 3.5)}</g>` +
      `<path data-part="sweat" d="M132 40q-9 15 0 22q9 -7 0 -22Z" fill="#9BDCFF"/>` },
  { id: "lucky", name: "Dazzled", shape: "squircle", colour: "#FFA37F", hover: "pulse",
    art: `<g data-part="spark">${star4(52, 62, 24)}</g><g data-part="spark">${star4(108, 62, 24)}</g>` + bigMouth(92, 126, 30) },
  { id: "wink", name: "Wink", shape: "squircle", colour: "#F96A4B", hover: "bounce",
    art: box(32, 42, 48, 48, 11, 48, 58, 18) + `<g data-part="wink">${stroke("M98 56L126 70L98 84", 7)}</g>` + stroke("M50 112Q86 132 120 102") },
  { id: "signal", name: "No signal", shape: "circle", colour: "#1FA39F", hover: "slide",
    art: [0, 1].map((i) => `<g data-part="glitch" data-dir="${i}">${rect(34 + i * 56, 54, 28, 9, 0, W)}${rect(42 + i * 56 - (i ? 6 : 0), 66, 32, 9, 0, W)}${rect(54 + i * 56 - (i ? 6 : 0), 66, 10, 9, 0, K)}${rect(34 + i * 56, 78, 22, 9, 0, W)}</g>`).join("") + stroke("M60 112H100", 6) },
  { id: "yum", name: "Yum", shape: "squircle", colour: "#F7C531", hover: "wobble",
    art: `<g data-part="eye">${stroke("M36 68Q52 46 68 68", 7)}${stroke("M92 68Q108 46 124 68", 7)}</g>` +
      `<path d="M52 92Q80 132 108 92Z" fill="${K}"/>${rect(58, 93, 44, 9, 3, W)}<path data-part="tongue" d="M88 106q18 -4 17 10q-2 13 -18 8z" fill="#FF6F86"/>` + stroke("M38 96l-8 -4M122 96l8 -4", 4) },
];


const lids = (colour: string, y: number, left = 54, right = 106, r = 18) =>
  `<g data-part="lid"><path d="M${left - r - 1.4} ${y + 0.5}A${r + 1.4} ${r + 1.4} 0 0 1 ${left + r + 1.4} ${y + 0.5}Z" fill="${colour}"/><path d="M${right - r - 1.4} ${y + 0.5}A${r + 1.4} ${r + 1.4} 0 0 1 ${right + r + 1.4} ${y + 0.5}Z" fill="${colour}"/></g>` +
  stroke(`M${left - r - 1} ${y}H${left + r + 1}`, 5) + stroke(`M${right - r - 1} ${y}H${right + r + 1}`, 5);
const glasses = (fill = "#15131C") =>
  `${rect(24, 56, 50, 32, 13, fill)}${rect(86, 56, 50, 32, 13, fill)}${stroke("M74 66H86", 6, fill)}${stroke("M24 64L14 58", 5, fill)}${stroke("M136 64L146 58", 5, fill)}` +
  `<path data-part="glint" d="M32 64H48L38 80H32Z" fill="${W}" opacity=".3"/><path data-part="glint" d="M94 64H110L100 80H94Z" fill="${W}" opacity=".3"/>`;
const rings = (colour: string, width: number, cy = 61) =>
  [54, 106].map((cx, i) => `<g data-part="spin" data-dir="${i}"><rect x="${cx - 19}" y="${cy - 19}" width="38" height="38" rx="9" fill="none" stroke="${colour}" stroke-width="${width}"/><rect x="${cx - 10}" y="${cy - 10}" width="20" height="20" rx="5" fill="none" stroke="${colour}" stroke-width="${width}"/><rect x="${cx - 4}" y="${cy - 4}" width="8" height="8" rx="2" fill="${colour}"/></g>`).join("");

/** Twenty more, on diamonds, triangles, hexagons and pills. */
const SHAPES: Draft[] = [
  { id: "cosmic", name: "Cosmic", set: "shapes", shape: "diamond", colour: "#7B3AD9", hover: "spinpop", place: [0, 2, 0.82],
    art: `<g data-part="spark">${star5(52, 64, 24, 11)}${rect(47, 59, 10, 10, 2, K)}</g><g data-part="spark">${star5(108, 64, 24, 11)}${rect(103, 59, 10, 10, 2, K)}</g>` + stroke("M60 108Q80 124 100 108") },
  { id: "quest", name: "Side quest", set: "shapes", shape: "pill", colour: "#FF9F85", hover: "slide", place: [0, 0, 0.95],
    art: `<g data-part="eye">${rect(32, 62, 42, 16, 8, W)}${rect(86, 62, 42, 16, 8, W)}<g data-part="look"><circle cx="64" cy="70" r="7" fill="${K}"/><circle cx="118" cy="70" r="7" fill="${K}"/></g></g>` + stroke("M54 100Q70 114 90 98") },
  { id: "drama", name: "Drama", set: "shapes", shape: "triangle", colour: "#3BB8B8", hover: "shake", place: [0, 17, 0.8],
    art: ball(54, 64, 15, 0, 3, 7) + ball(106, 64, 15, 0, 3, 7) + `<g data-part="brows">${stroke("M32 44L72 58", 7)}${stroke("M128 44L88 58", 7)}</g>` +
      `<g data-part="mouth"><path d="M60 100Q80 90 100 100L94 128Q80 134 66 128Z" fill="${K}"/></g>` },
  { id: "vibe", name: "Vibe check", set: "shapes", shape: "hexagon", colour: "#C6F52A", hover: "nod", place: [0, 2, 0.9],
    art: glasses() + stroke("M88 42Q108 30 128 44", 5) + stroke("M60 110Q80 124 100 110") },
  { id: "nap", name: "Power nap", set: "shapes", shape: "pill", colour: "#FF63AE", hover: "float", place: [-4, 0, 0.95],
    art: `<g data-part="eye">${stroke("M34 66Q50 80 66 66", 6)}${stroke("M92 66Q108 80 124 66", 6)}</g><g data-part="mouth"><ellipse cx="102" cy="102" rx="6.5" ry="8.5" fill="${K}"/></g>` +
      `<g data-part="zzz">${stroke("M126 86h13l-13 14h13", 4.2, W)}${stroke("M144 70h8l-8 9h8", 3.4, W)}</g>` },
  { id: "oops", name: "Oopsie", set: "shapes", shape: "triangle", colour: "#FF6A3D", hover: "wobble", place: [0, 18, 0.8],
    art: ball(52, 66, 17, -3, -2, 7.5) + ball(104, 62, 14, 3, -2, 6.5) + stroke("M54 110q6 -8 12 0t12 0t12 0t12 0", 5) },
  { id: "bigmood", name: "Big mood", set: "shapes", shape: "hexagon", colour: "#7DF0C8", hover: "nod", place: [0, 2, 0.92],
    art: ball(54, 76, 17, 0, 6, 8) + ball(106, 76, 17, 0, 6, 8) + lids("#7DF0C8", 76) + stroke("M34 64Q54 52 74 64", 6, "#43BFA0") + stroke("M86 64Q106 52 126 64", 6, "#43BFA0") + stroke("M60 114Q80 100 100 114") },
  { id: "chill", name: "Zero chill", set: "shapes", shape: "diamond", colour: "#F2452B", hover: "shake", place: [0, 2, 0.78],
    art: ball(56, 78, 14, 0, 2, 7) + ball(104, 78, 14, 0, 2, 7) + `<g data-part="brows">${stroke("M30 44L76 66", 11)}${stroke("M130 44L84 66", 11)}</g>` +
      `<g data-part="mouth">${rect(44, 98, 72, 32, 11, K)}${rect(49, 103, 62, 22, 7, W)}${stroke("M65 103V125M80 103V125M95 103V125M49 114H111", 3.5)}</g>` },
  { id: "armor", name: "Plot armor", set: "shapes", shape: "hexagon", colour: "#FFC61A", hover: "nod", place: [0, 2, 0.9],
    art: ball(54, 74, 15, 3, 3, 7) + ball(106, 74, 15, 3, 3, 7) + `<g data-part="brows">${stroke("M34 50L74 62", 8)}${stroke("M126 50L86 62", 8)}</g>` +
      `<g data-part="mouth"><path d="M46 98Q84 120 122 92Q118 126 84 128Q52 128 46 98Z" fill="${K}"/>${rect(60, 104, 50, 9, 3, W)}</g>` },
  { id: "fog", name: "Brain fog", set: "shapes", shape: "pill", colour: "#9494F2", hover: "spinpop", place: [0, 0, 0.9],
    art: rings(W, 4) + stroke("M62 104q6 -6 12 0t12 0t12 0", 4.5, W) },
  { id: "main", name: "Main character", set: "shapes", shape: "hexagon", colour: "#7A2FDB", hover: "pulse", place: [0, 2, 0.9],
    art: `<g data-part="eye"><circle cx="52" cy="62" r="21" fill="${W}"/><circle cx="108" cy="62" r="21" fill="${W}"/><circle cx="52" cy="62" r="15" fill="${K}"/><circle cx="108" cy="62" r="15" fill="${K}"/></g>` +
      `<g data-part="spark">${star4(52, 62, 9)}${star4(108, 62, 9)}</g><g data-part="spark">${star4(20, 104, 8)}${star4(140, 104, 8)}</g>` + bigMouth(90, 126, 30) },
  { id: "battery", name: "Low battery", set: "shapes", shape: "pill", colour: "#2FC4C8", hover: "float", place: [0, 0, 0.95],
    art: ball(52, 72, 17, 0, 7, 8) + ball(108, 72, 17, 0, 7, 8) + lids("#2FC4C8", 72, 52, 108) + stroke("M36 94Q52 102 68 94", 4, "#1E9A9E") + stroke("M92 94Q108 102 124 94", 4, "#1E9A9E") + stroke("M64 112Q80 104 96 112") },
  { id: "voltage", name: "High voltage", set: "shapes", shape: "triangle", colour: "#D6FF2A", hover: "bounce", place: [0, 17, 0.8],
    art: `<g data-part="eye">${stroke("M36 56L66 66L36 76", 7)}${stroke("M124 56L94 66L124 76", 7)}</g>` + bigMouth(88, 124, 28) },
  { id: "blank", name: "Blank", set: "shapes", shape: "hexagon", colour: "#FF7A2F", hover: "slide", place: [0, 2, 0.92],
    art: box(34, 50, 38, 38, 7, 45, 62, 14) + box(88, 50, 38, 38, 7, 99, 62, 14) + stroke("M60 112H100") },
  { id: "overload", name: "Joy overload", set: "shapes", shape: "pill", colour: "#7DF0C8", hover: "bounce", place: [0, -2, 0.82],
    art: `<g data-part="eye">${stroke("M34 64Q50 38 66 64", 7)}${stroke("M94 64Q110 38 126 64", 7)}</g>` + bigMouth(86, 134, 42) },
  { id: "attack", name: "Sneak attack", set: "shapes", shape: "triangle", colour: "#FF4A2A", hover: "wobble", place: [0, 17, 0.8],
    art: ball(56, 70, 12, 3, 2, 6) + ball(104, 66, 11, 3, 2, 5.5) + `<g data-part="brows">${stroke("M34 54L72 64", 8)}${stroke("M128 44L90 58", 8)}</g>` +
      `<g data-part="mouth"><path d="M54 98Q84 126 116 92Q112 122 84 126Q58 126 54 98Z" fill="${K}"/>${rect(68, 104, 34, 8, 3, W)}</g>` },
  { id: "focus", name: "Soft focus", set: "shapes", shape: "hexagon", colour: "#8F8FF0", hover: "pulse", place: [0, 2, 0.92],
    art: `<g data-part="spark"><rect x="34" y="46" width="38" height="32" rx="9" fill="${W}" opacity=".18" stroke="${W}" stroke-width="4.5"/><rect x="88" y="46" width="38" height="32" rx="9" fill="${W}" opacity=".18" stroke="${W}" stroke-width="4.5"/></g>` + stroke("M66 104Q80 114 94 104", 5, W) },
  { id: "panic", name: "Panic", set: "shapes", shape: "diamond", colour: "#FF9E80", hover: "shiver", place: [0, 2, 0.8],
    art: `<g data-part="eye">${rect(36, 46, 36, 34, 6, W)}${rect(88, 46, 36, 34, 6, W)}<g data-part="tremble">${rect(49, 59, 10, 10, 2, K)}${rect(101, 59, 10, 10, 2, K)}</g></g>` +
      `<g data-part="mouth"><path d="M56 98Q80 86 104 98L96 128Q80 134 64 128Z" fill="${K}"/>${rect(66, 99, 28, 8, 3, W)}${tongue(80, 124)}</g>` },
  { id: "glitch", name: "Glitch out", set: "shapes", shape: "hexagon", colour: "#3BC9C9", hover: "slide", place: [0, 2, 0.92],
    art: [0, 1].map((i) => `<g data-part="glitch" data-dir="${i}">${rect(34 + i * 56, 54, 28, 9, 0, W)}${rect(42 + i * 56 - (i ? 6 : 0), 66, 32, 9, 0, W)}${rect(54 + i * 56 - (i ? 6 : 0), 66, 10, 9, 0, K)}${rect(34 + i * 56, 78, 22, 9, 0, W)}</g>`).join("") + stroke("M60 112H100", 6) },
  { id: "sparkjoy", name: "Sparkle", set: "shapes", shape: "triangle", colour: "#FF5FA8", hover: "pulse", place: [0, 17, 0.82],
    art: `<g data-part="spark">${star4(56, 66, 17)}</g><g data-part="spark">${star4(104, 66, 17)}</g>` + stroke("M62 104Q80 120 98 104") },
];

/** Googly eyes for a creature. */
const googly = (cx: number, cy: number, gap = 24, r = 11, px = 0, py = 1) => ball(cx - gap / 2, cy, r, px, py, r * 0.52) + ball(cx + gap / 2, cy, r, px, py, r * 0.52);
const swayed = (body: string) => `<g data-part="sway">${body}</g>`;
const blade = (cx: number, cy: number, rx: number, ry: number, rot: number, fill: string) => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" transform="rotate(${rot} ${cx} ${cy})" fill="${fill}"/>`;
const fat = (d: string, width: number, colour: string) => `<path d="${d}" fill="none" stroke="${colour}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round"/>`;
const ray = (i: number, n: number, from: number, to: number, w: number, colour: string) => {
  const a = (i / n) * Math.PI * 2;
  return `<path d="M${(80 + Math.cos(a) * from).toFixed(1)} ${(80 + Math.sin(a) * from).toFixed(1)}L${(80 + Math.cos(a) * to).toFixed(1)} ${(80 + Math.sin(a) * to).toFixed(1)}" stroke="${colour}" stroke-width="${w}" stroke-linecap="round"/>`;
};
const spikes = (n: number, R: number, r: number) => `M${Array.from({ length: n * 2 }, (_, i) => { const a = ((-90 + (i * 180) / n) * Math.PI) / 180; const d = i % 2 ? r : R; return `${(80 + Math.cos(a) * d).toFixed(1)} ${(80 + Math.sin(a) * d).toFixed(1)}`; }).join("L")}Z`;
const spiral = `M${Array.from({ length: 64 }, (_, i) => { const a = i * 0.21; const r = 6 + i * 0.96; return `${(80 + Math.cos(a) * r).toFixed(1)} ${(80 + Math.sin(a) * r).toFixed(1)}`; }).join("L")}`;
const scallops = Array.from({ length: 8 }, (_, i) => `Q${144 - i * 16 - 8} ${118} ${144 - (i + 1) * 16} 104`).join("");

/** Twenty creatures that are their own silhouette: no tile, just the shape and a pair of eyes. */
const CRITTERS: Draft[] = [
  { id: "bloom", name: "Bloom", set: "critters", shape: "free", colour: "#FFD21F", hover: "spinpop",
    art: `<g data-part="spin">${Array.from({ length: 8 }, (_, i) => `<ellipse cx="80" cy="32" rx="17" ry="28" transform="rotate(${i * 45} 80 80)" fill="#FFD21F"/>`).join("")}</g><circle cx="80" cy="80" r="30" fill="#FFD21F"/>` + googly(80, 80) },
  { id: "sprig", name: "Sprig", set: "critters", shape: "free", colour: "#8DC63F", hover: "wobble",
    art: swayed(fat("M50 144Q56 100 84 70T112 20", 7, "#8DC63F") + [[62, 116, -35], [100, 104, 40], [66, 86, -40], [108, 70, 35], [82, 52, -30], [110, 36, 20], [118, 22, 60]].map(([x, y, r]) => blade(x, y, 12, 7.5, r, "#8DC63F")).join("")) + googly(82, 80, 20, 9) },
  { id: "whirl", name: "Whirl", set: "critters", shape: "free", colour: "#2D52D6", hover: "spinpop",
    art: `<g data-part="spin">${fat(spiral, 19, "#2D52D6")}</g>` + googly(80, 80, 22, 10, 0, 2) },
  { id: "zest", name: "Zest", set: "critters", shape: "free", colour: "#FF8A1F", hover: "bounce",
    art: swayed(`<g transform="rotate(-18 80 100)"><path d="M12 112A68 68 0 0 1 148 112Z" fill="#FF8A1F"/><path d="M24 108A56 56 0 0 1 136 108Z" fill="#FFD27A"/>${["M80 108L38 78", "M80 108L56 56", "M80 108L80 52", "M80 108L106 56", "M80 108L124 80"].map((d) => fat(d, 4, "#FF8A1F")).join("")}</g>`) + googly(80, 82, 30, 10, 0, 2) },
  { id: "puff", name: "Puff", set: "critters", shape: "free", colour: "#FF9EC8", hover: "float",
    art: swayed(`<circle cx="46" cy="90" r="28" fill="#FF9EC8"/><circle cx="80" cy="62" r="34" fill="#FF9EC8"/><circle cx="116" cy="84" r="30" fill="#FF9EC8"/><circle cx="80" cy="100" r="36" fill="#FF9EC8"/><circle cx="50" cy="66" r="22" fill="#FF9EC8"/><circle cx="110" cy="58" r="20" fill="#FF9EC8"/>`) + ball(64, 86, 12, 0, 4, 6) + ball(96, 86, 12, 0, 4, 6) + lids("#FF9EC8", 86, 64, 96, 12) },
  { id: "twist", name: "Twist", set: "critters", shape: "free", colour: "#F2483B", hover: "wobble",
    art: swayed(fat("M24 122C58 104 66 66 50 48C36 32 14 52 36 72C54 88 106 88 124 72C146 52 124 32 110 48C94 66 102 104 136 122", 15, "#F2483B")) + googly(80, 82, 22, 10) },
  { id: "fern", name: "Fern", set: "critters", shape: "free", colour: "#5FD0A6", hover: "wobble",
    art: swayed(fat("M66 148Q72 96 100 34", 7, "#5FD0A6") + [[48, 120, -50], [90, 126, 50], [50, 96, -40], [92, 96, 40], [58, 70, -35], [98, 70, 35], [74, 46, -25], [104, 46, 30]].map(([x, y, r]) => blade(x, y, 22, 9, r, "#5FD0A6")).join("")) + googly(74, 86, 20, 9) },
  { id: "flick", name: "Flick", set: "critters", shape: "free", colour: "#A57CF2", hover: "pulse",
    art: `<g data-part="flicker"><path d="M86 14C94 44 128 64 124 100C121 130 98 146 78 146C54 146 36 128 38 102C40 80 56 72 62 56C66 44 62 30 86 14Z" fill="#A57CF2"/></g>` + googly(74, 108, 24, 11) },
  { id: "zig", name: "Zig", set: "critters", shape: "free", colour: "#FF8A1F", hover: "slide",
    art: swayed(fat("M34 46H118L40 82H124L36 120H128", 24, "#D96A0B").replace('d="', 'transform="translate(4 5)" d="') + fat("M34 46H118L40 82H124L36 120H128", 24, "#FF8A1F")) + googly(72, 46, 22, 9, 0, 2) },
  { id: "dart", name: "Dart", set: "critters", shape: "free", colour: "#F2483B", hover: "slide",
    art: swayed(`<path d="M150 80L70 32L86 80L70 128Z" fill="#F2483B"/><path d="M12 34L64 80L12 126L34 80Z" fill="#F2483B"/><path d="M70 32L86 80L70 128L58 80Z" fill="#F2483B"/>`) + googly(100, 80, 18, 9) },
  { id: "arch", name: "Arch", set: "critters", shape: "free", colour: "#2D5CE0", hover: "bounce",
    art: swayed(fat("M38 138V72A42 42 0 0 1 122 72V138", 36, "#2D5CE0")) + googly(80, 56, 26, 12) },
  { id: "comb", name: "Comb", set: "critters", shape: "free", colour: "#FFD21F", hover: "nod",
    art: swayed(`<rect x="20" y="82" width="120" height="58" rx="29" fill="#FFD21F"/>${Array.from({ length: 7 }, (_, i) => rect(22 + i * 17.6, 22, 11, 76, 5.5, "#FFD21F")).join("")}`) + googly(80, 112, 30, 11) },
  { id: "wave", name: "Wave", set: "critters", shape: "free", colour: "#2D5CE0", hover: "float",
    art: swayed(`<path d="M12 132V76C12 56 36 50 46 64C54 44 78 42 86 58C96 44 122 46 130 64C142 52 150 62 148 80V132Z" fill="#2D5CE0"/>`) + ball(54, 100, 12, 0, 4, 6) + ball(106, 100, 12, 0, 4, 6) + lids("#2D5CE0", 100, 54, 106, 12) },
  { id: "splat", name: "Splat", set: "critters", shape: "free", colour: "#E83E9B", hover: "squish",
    art: swayed(`<circle cx="80" cy="82" r="32" fill="#E83E9B"/><circle cx="52" cy="68" r="19" fill="#E83E9B"/><circle cx="106" cy="62" r="23" fill="#E83E9B"/><circle cx="114" cy="104" r="19" fill="#E83E9B"/><circle cx="62" cy="108" r="21" fill="#E83E9B"/><circle cx="130" cy="58" r="7" fill="#E83E9B"/><circle cx="34" cy="94" r="8" fill="#E83E9B"/><circle cx="126" cy="128" r="8" fill="#E83E9B"/><circle cx="26" cy="76" r="5" fill="#E83E9B"/>`) + googly(80, 84, 26, 11) },
  { id: "dome", name: "Dome", set: "critters", shape: "free", colour: "#A87CF0", hover: "float",
    art: swayed(`<path d="M16 104A64 64 0 0 1 144 104${scallops}Z" fill="#A87CF0"/>`) + googly(80, 78, 30, 12) },
  { id: "star", name: "Star", set: "critters", shape: "free", colour: "#FFC61A", hover: "spinpop",
    art: `<g data-part="spin"><path d="${spikes(8, 70, 34)}" fill="#FFC61A" stroke="#FFC61A" stroke-width="6" stroke-linejoin="round"/></g>` + googly(80, 82, 24, 11) },
  { id: "spike", name: "Spike", set: "critters", shape: "free", colour: "#FF8A1F", hover: "shake",
    art: swayed(`<path d="M14 126L24 70L42 102L54 46L68 100L80 26L92 100L106 46L118 102L136 70L146 126Z" fill="#FF8A1F" stroke="#FF8A1F" stroke-width="6" stroke-linejoin="round"/>`) + ball(60, 108, 11, 0, 3, 5.5) + ball(100, 108, 11, 0, 3, 5.5) + stroke("M44 90L72 100", 5, "#8A3A00") + stroke("M116 90L88 100", 5, "#8A3A00") },
  { id: "gleam", name: "Gleam", set: "critters", shape: "free", colour: "#FF9EC8", hover: "pulse",
    art: `<g data-part="spark">${star4(80, 82, 68).replace(`fill="${W}"`, 'fill="#FF9EC8"')}</g><g data-part="spark">${star4(132, 34, 12).replace(`fill="${W}"`, 'fill="#FF9EC8"')}</g><g data-part="spark">${star4(30, 130, 10).replace(`fill="${W}"`, 'fill="#FF9EC8"')}</g>` + googly(80, 84, 24, 11) },
  { id: "burst", name: "Burst", set: "critters", shape: "free", colour: "#F2483B", hover: "pulse",
    art: `<g data-part="spin">${Array.from({ length: 28 }, (_, i) => ray(i, 28, 34, i % 2 ? 62 : 70, 5, "#F2483B")).join("")}</g><circle cx="80" cy="80" r="38" fill="#F2483B"/>` + googly(80, 80, 24, 11) },
  { id: "swoosh", name: "Swoosh", set: "critters", shape: "free", colour: "#6FD6B0", hover: "slide",
    art: swayed(`<path d="M14 122C28 82 64 54 106 50C132 48 152 62 148 88C145 112 118 126 94 118C78 112 72 98 82 90C60 98 48 112 14 122Z" fill="#6FD6B0"/><path d="M58 98C70 82 92 74 112 74" fill="none" stroke="#9BEBCB" stroke-width="5" stroke-linecap="round"/>`) + googly(118, 86, 22, 10) },
];

/** A boxy eye: a white rectangle with a square pupil that can look about. */
const blk = (x: number, y: number, w: number, h: number, px: number, py: number, pw: number, ph = pw) =>
  `<g data-part="eye">${rect(x, y, w, h, 6, W)}<g data-part="look">${rect(x + px, y + py, pw, ph, 2.5, K)}</g></g>`;
const bar = (x: number, y: number, w: number, h: number, rot = 0) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="3" transform="rotate(${rot} ${x + w / 2} ${y + h / 2})" fill="${K}"/>`;

/** Twenty on true squares, with boxy eyes and heavy brows. */
const SQUARES: Draft[] = [
  { id: "towers", name: "Towers", set: "squares", shape: "square", colour: "#FF2A1F", hover: "shake",
    art: blk(32, 30, 40, 74, 8, 40, 22, 16) + blk(88, 30, 40, 74, 10, 14, 22, 16) + stroke("M50 128Q80 104 110 128", 8) },
  { id: "bright", name: "Bright eyed", set: "squares", shape: "square", colour: "#1E90FF", hover: "bounce",
    art: blk(32, 46, 42, 40, 8, 10, 20) + blk(86, 46, 42, 40, 8, 10, 20) + stroke("M58 114Q80 130 102 114", 7) },
  { id: "stagger", name: "Stagger", set: "squares", shape: "square", colour: "#8A4CE0", hover: "wobble",
    art: blk(32, 56, 42, 22, 6, 5, 14, 12) + blk(86, 46, 42, 22, 20, 5, 14, 12) + stroke("M56 126Q80 100 104 126", 8) + bar(34, 40, 34, 8) },
  { id: "deadpan", name: "Deadpan", set: "squares", shape: "square", colour: "#D6FF1A", hover: "nod",
    art: blk(40, 24, 32, 80, 8, 46, 14, 20) + blk(88, 24, 32, 80, 10, 46, 14, 20) + bar(58, 120, 44, 8) },
  { id: "smirk", name: "Side eye", set: "squares", shape: "square", colour: "#8A4CE0", hover: "slide",
    art: `<g data-part="brows">${bar(30, 32, 44, 9)}${bar(86, 34, 40, 9, 10)}</g>` + blk(32, 52, 42, 30, 22, 8, 16, 14) + blk(88, 52, 40, 30, 20, 8, 16, 14) + stroke("M62 116L96 112L110 126", 7) },
  { id: "glare", name: "Glare", set: "squares", shape: "square", colour: "#FF7A00", hover: "shake",
    art: `<g data-part="brows">${bar(26, 44, 48, 11, 14)}${bar(86, 44, 48, 11, -14)}</g>` + blk(36, 62, 34, 28, 10, 8, 14, 12) + blk(90, 62, 34, 28, 10, 8, 14, 12) + bar(60, 116, 40, 7) },
  { id: "squint", name: "Squint", set: "squares", shape: "square", colour: "#FF2A1F", hover: "shiver",
    art: `<g data-part="eye">${bar(28, 58, 46, 9)}</g>` + blk(88, 42, 40, 36, 8, 8, 18, 16) + stroke("M54 124Q80 104 106 124", 8) },
  { id: "glee", name: "Glee", set: "squares", shape: "square", colour: "#12D65A", hover: "bounce",
    art: blk(32, 30, 50, 48, 10, 14, 22) + blk(96, 44, 30, 30, 8, 8, 14) + `<g data-part="mouth"><path d="M34 96H126Q118 134 80 134Q42 134 34 96Z" fill="${K}"/>${rect(44, 97, 72, 9, 3, W)}</g>` },
  { id: "unbothered", name: "Unbothered", set: "squares", shape: "square", colour: "#1E90FF", hover: "nod",
    art: blk(32, 50, 42, 34, 8, 14, 18, 18) + blk(86, 50, 42, 34, 8, 14, 18, 18) + `<g data-part="lid">${rect(30, 48, 46, 17, 4, "#1E90FF")}${rect(84, 48, 46, 17, 4, "#1E90FF")}</g>` + bar(28, 62, 48, 8) + bar(84, 62, 48, 8) + bar(70, 114, 24, 7) },
  { id: "shocked", name: "Shocked", set: "squares", shape: "square", colour: "#FF7A00", hover: "pulse",
    art: blk(34, 36, 40, 42, 14, 16, 16) + blk(86, 36, 40, 42, 10, 16, 16) + `<g data-part="mouth">${rect(70, 100, 20, 30, 8, K)}</g>` },
  { id: "plot", name: "Plotting", set: "squares", shape: "square", colour: "#FF1F8E", hover: "wobble",
    art: `<g data-part="brows">${bar(28, 38, 46, 9, -8)}${bar(88, 34, 38, 9, 12)}</g>` + blk(34, 52, 40, 30, 8, 8, 16, 14) + blk(88, 52, 40, 30, 8, 8, 16, 14) + stroke("M58 112Q84 128 108 108", 7) },
  { id: "zen", name: "Zen", set: "squares", shape: "square", colour: "#D6FF1A", hover: "float",
    art: `<g data-part="eye">${stroke("M34 66Q50 44 66 66", 7)}${stroke("M94 66Q110 44 126 66", 7)}</g>` + stroke("M66 108Q80 120 94 108", 6) },
  { id: "void", name: "Void", set: "squares", shape: "square", colour: "#8A4CE0", hover: "squish",
    art: blk(32, 38, 44, 42, 8, 12, 20) + blk(88, 40, 36, 34, 8, 10, 16) + `<g data-part="mouth"><rect x="56" y="104" width="48" height="22" rx="11" fill="none" stroke="${K}" stroke-width="7"/></g>` },
  { id: "furnace", name: "Furnace", set: "squares", shape: "square", colour: "#FF2A1F", hover: "shake",
    art: `<g data-part="brows">${bar(24, 34, 54, 14, 16)}${bar(82, 34, 54, 14, -16)}</g>` + blk(38, 58, 30, 24, 8, 6, 14, 12) + blk(92, 58, 30, 24, 8, 6, 14, 12) +
      `<g data-part="mouth">${rect(36, 100, 88, 34, 8, K)}${rect(42, 106, 76, 22, 4, W)}${stroke("M60 106V128M80 106V128M100 106V128M42 117H118", 3.5)}</g>` },
  { id: "shy", name: "Shy", set: "squares", shape: "square", colour: "#FF1F8E", hover: "slide",
    art: blk(32, 44, 42, 40, 22, 14, 18) + blk(86, 44, 42, 40, 22, 14, 18) + stroke("M70 114Q80 120 92 112", 6) },
  { id: "swagger", name: "Swagger", set: "squares", shape: "square", colour: "#12D65A", hover: "bounce",
    art: blk(32, 44, 46, 42, 10, 12, 20) + `<g data-part="wink">${stroke("M96 56L124 68L96 80", 7)}</g>` + stroke("M54 112Q86 130 116 104", 7) },
  { id: "dizzy", name: "Dizzy", set: "squares", shape: "square", colour: "#FF7A00", hover: "wobble",
    art: blk(30, 28, 52, 50, 10, 20, 24) + blk(98, 44, 28, 28, 6, 6, 14) + stroke("M50 114q8 -10 16 0t16 0t16 0t14 0", 6) },
  { id: "drift", name: "Drift", set: "squares", shape: "square", colour: "#1E90FF", hover: "float",
    art: blk(30, 48, 36, 36, 8, 14, 14) + `<g data-part="eye">${bar(88, 64, 40, 9)}</g>` + `<g data-part="mouth"><ellipse cx="62" cy="112" rx="6" ry="9" fill="${K}"/></g>` },
  { id: "bleb", name: "Bleb", set: "squares", shape: "square", colour: "#12D65A", hover: "squish",
    art: blk(32, 38, 42, 38, 8, 8, 18) + blk(86, 38, 42, 38, 8, 8, 18) + stroke("M42 100Q80 126 118 100", 7) + `<path data-part="tongue" d="M70 112q10 4 20 0v14q-10 12 -20 0z" fill="#FF6F86"/>` },
  { id: "pop", name: "Pop", set: "squares", shape: "square", colour: "#D6FF1A", hover: "pulse",
    art: blk(34, 28, 40, 40, 8, 8, 16) + blk(86, 28, 40, 40, 8, 8, 16) + `<g data-part="mouth"><path d="M34 88H126Q120 130 80 130Q40 130 34 88Z" fill="${K}"/>${rect(42, 89, 76, 12, 3, W)}</g>` },
  { id: "starry", name: "Starry", set: "squares", shape: "square", colour: "#FF1F8E", hover: "spinpop",
    art: `<g data-part="eye">${rect(32, 38, 44, 44, 8, W)}${rect(84, 38, 44, 44, 8, W)}</g><g data-part="spark">${star4(54, 60, 14).replace(`fill="${W}"`, `fill="${K}"`)}</g><g data-part="spark">${star4(106, 60, 14).replace(`fill="${W}"`, `fill="${K}"`)}</g>` + stroke("M60 108Q80 126 100 108", 7) },
];

const DRAFTS: Draft[] = [...TILES, ...SHAPES, ...CRITTERS, ...SQUARES];

export interface Mood extends Draft {
  /** What it says about how you feel. */
  meaning: string;
}

export const MOODS: readonly Mood[] = DRAFTS.map((d) => ({ ...d, set: d.set ?? "tiles", meaning: d.name }));
export type MoodId = (typeof MOODS)[number]["id"];

export const MOOD_TILES = ["auto", "circle", "squircle", "square"] as const;
export const MOOD_PALETTES = ["vivid", "soft", "deep", "mono"] as const;
export type MoodTile = (typeof MOOD_TILES)[number];
export type MoodPalette = (typeof MOOD_PALETTES)[number];

const channels = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
const toHex = (c: number[]) => `#${c.map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, "0")).join("")}`.toUpperCase();
/** The colour a mood wears in a palette: vivid is as drawn. */
export function recolour(hex: string, palette: MoodPalette): string {
  const c = channels(hex);
  if (palette === "soft") return toHex(c.map((v) => v + (255 - v) * 0.5));
  if (palette === "deep") return toHex(c.map((v) => v * 0.66));
  if (palette === "mono") { const y = 0.3 * c[0] + 0.59 * c[1] + 0.11 * c[2]; return toHex([y, y, y].map((v) => 70 + v * 0.62)); }
  return hex;
}

export interface MoodsOptions {
  /** Seed: the same name always gives the same mood. */
  name?: string;
  /** Pin one: "moods/spark" or "spark". */
  avatar?: `moods/${string}` | (string & {});
  motion?: AvatarMotion;
  /** Draw every mood on this tile instead of its own. Creatures with no tile are left as they are. */
  tile?: MoodTile;
  /** Wear a different set of colours. */
  palette?: MoodPalette;
  /** Accessible name; `true` uses the name or the mood's. */
  title?: boolean | string;
}

export interface RenderMoodsOptions extends MoodsOptions {
  size?: number | string;
  /** Set false for strict CSP and load styles/moods.css instead. */
  embedStyles?: boolean;
  nonce?: string;
}

export function resolveMood({ name, avatar }: MoodsOptions = {}) {
  const wanted = avatar?.trim().toLowerCase().replace("moods/", "");
  const pinned = MOODS.find((m) => m.id === wanted);
  const seed = name?.trim() || BRAND.name;
  const mood = pinned ?? MOODS.find((m) => m.id === rendezvous(seed, "moods", Object.fromEntries(MOODS.map((x) => [x.id, 1]))))!;
  return { ...mood, seed };
}

export function buildMoodsSvg(options: MoodsOptions = {}) {
  const mood = resolveMood(options);
  // These arrive from URLs and HTML attributes, so never trust the declared types.
  const motion = MOTIONS.includes(options.motion!) ? options.motion! : "auto";
  const tileChoice = MOOD_TILES.includes(options.tile!) ? options.tile! : "auto";
  const shape: Shape = mood.shape !== "free" && tileChoice !== "auto" ? tileChoice : mood.shape;
  const forced = shape !== mood.shape;
  const palette = MOOD_PALETTES.includes(options.palette!) ? options.palette! : "vivid";
  const c = recolour(mood.colour, palette);
  const outline = `fill="${c}" stroke="${c}" stroke-width="14" stroke-linejoin="round"`;
  const tile = {
    circle: `<circle cx="80" cy="80" r="76" fill="${c}"/>`,
    squircle: `<rect x="6" y="6" width="148" height="148" rx="42" fill="${c}"/>`,
    diamond: `<rect x="27" y="27" width="106" height="106" rx="22" transform="rotate(45 80 80)" fill="${c}"/>`,
    triangle: `<path d="M80 22L142 130H18Z" ${outline}/>`,
    hexagon: `<path d="M80 16L135.4 48V112L80 144L24.6 112V48Z" ${outline}/>`,
    pill: `<rect x="5" y="30" width="150" height="100" rx="50" fill="${c}"/>`,
    free: "",
    square: `<rect x="4" y="4" width="152" height="152" rx="30" fill="${c}"/>`,
  }[shape];
  const placed: [number, number, number] | undefined = forced ? undefined : mood.place;
  const [dx, dy, scale] = placed ?? (shape === "square" ? [0, 0, 1.08] : [0, 0, 1]);
  const face = palette === "vivid" ? mood.art : mood.art.split(mood.colour).join(c);
  const art = placed || shape === "square" ? `<g transform="translate(${80 + dx} ${80 + dy}) scale(${scale}) translate(-80 -80)">${face}</g>` : face;
  const data = `data-${P}`;
  const dataAttributes: Record<string, string> = {
    [data]: "moods",
    [`${data}-mood`]: mood.id,
    [`${data}-motion`]: motion,
    [`${data}-phase`]: String(hashSeed(`${mood.seed}::${mood.id}::phase`) % 6),
  };
  const titleText = typeof options.title === "string" ? options.title.trim() || undefined : options.title === true ? options.name?.trim() || mood.name : undefined;
  const innerMarkup = `<g data-part="body">${tile}<g data-part="face">${art}</g></g>`;
  return { mood, viewBox: "0 0 160 160", motion, dataAttributes, innerMarkup, titleText };
}

/** What the whole tile does when it is hovered. Origins are in the 160 by 160 drawing. */
const HOVER: Record<Hover, string> = {
  bounce: "0%,100%{transform:translateY(0) scale(1,1)}20%{transform:translateY(4px) scale(1.06,.92)}50%{transform:translateY(-16px) scale(.96,1.06)}75%{transform:translateY(0) scale(1.04,.96)}",
  shake: "0%,100%{transform:translateX(0)}15%{transform:translateX(-6px) rotate(-3deg)}35%{transform:translateX(6px) rotate(3deg)}55%{transform:translateX(-5px) rotate(-2deg)}75%{transform:translateX(4px) rotate(2deg)}",
  wobble: "0%,100%{transform:rotate(0)}20%{transform:rotate(-9deg)}45%{transform:rotate(8deg)}70%{transform:rotate(-4deg)}",
  pulse: "0%,100%{transform:scale(1)}30%{transform:scale(1.14)}55%{transform:scale(.96)}75%{transform:scale(1.06)}",
  nod: "0%,100%{transform:translateY(0) rotate(0)}30%{transform:translateY(6px) rotate(-3deg)}60%{transform:translateY(-2px) rotate(2deg)}",
  float: "0%,100%{transform:translateY(0)}50%{transform:translateY(-12px) rotate(2deg)}",
  squish: "0%,100%{transform:scale(1,1)}40%{transform:scale(1.1,.9)}70%{transform:scale(.94,1.07)}",
  spinpop: "0%{transform:rotate(0) scale(1)}60%{transform:rotate(360deg) scale(1.12)}100%{transform:rotate(360deg) scale(1)}",
  slide: "0%,100%{transform:translateX(0)}30%{transform:translateX(-12px)}70%{transform:translateX(12px)}",
  shiver: "0%,100%{transform:translate(0,0)}12%{transform:translate(-3px,1px)}24%{transform:translate(3px,-1px)}36%{transform:translate(-3px,-1px)}48%{transform:translate(3px,1px)}60%{transform:translate(-2px,0)}72%{transform:translate(2px,0)}",
};
const HOVER_TIMING: Record<Hover, string> = {
  bounce: "1.1s ease-in-out infinite", shake: ".6s ease-in-out infinite", wobble: ".9s ease-in-out infinite", pulse: "1s ease-in-out infinite", nod: "1s ease-in-out infinite",
  float: "1.6s ease-in-out infinite", squish: "1s ease-in-out infinite", spinpop: "1.4s cubic-bezier(.4,1.3,.5,1) infinite", slide: "1.1s ease-in-out infinite", shiver: ".35s linear infinite",
};
/** A few moods never sit still, even without a hover. */
const IDLE: Record<string, string> = {
  rage: `${P}-md-rage .24s steps(1) infinite`,
  calm: `${P}-md-breathe 4.2s ease-in-out infinite`,
  yikes: `${P}-md-rage .3s steps(1) infinite`,
};

/** The rules for Moods: blinking, looking about, talking, tears, sparkle, and a reaction on hover. */
export function buildMoodsStylesheet({ motions = ["auto", "hover", "always"] }: { motions?: readonly AvatarMotion[] } = {}): string {
  const R = `[data-${P}="moods"]`;
  const part = (n: string) => `[data-part="${n}"]`;
  const motion = (m: string) => `[data-${P}-motion="${m}"]`;
  const css =
    `${R}{overflow:visible;-webkit-tap-highlight-color:transparent}` +
    `${R} [data-part]{transform-box:fill-box;transform-origin:center}` +
    `${R} ${part("body")}{transform-box:view-box;transform-origin:80px 120px}` +
    `${R} ${part("mouth")},${R} ${part("tongue")},${R} ${part("lid")}{transform-origin:50% 0}` +
    `${R} ${part("sway")},${R} ${part("flicker")}{transform-origin:50% 100%}` +
    // Interactive moods: the tracker writes how far the pointer is, from -1 to 1, and the eyes and face lean that way.
    `${R} ${part("look")},${R} ${part("orbit")},${R} ${part("tremble")}{translate:calc(var(--${P}-nx,0)*6px) calc(var(--${P}-ny,0)*5px)}` +
    `${R} ${part("face")}{translate:calc(var(--${P}-nx,0)*3px) calc(var(--${P}-ny,0)*2.5px)}` +
    `${R}[data-${P}-tracking] ${part("look")},${R}[data-${P}-tracking] ${part("orbit")}{animation-play-state:paused}` +
    `${R}[data-${P}-interactive]{cursor:pointer}` +
    [0, 1, 2, 3, 4, 5].map((i) => `${R}[data-${P}-phase="${i}"]{--${P}-md:-${(i * 0.85).toFixed(2)}s}`).join("");

  const looping = (s: string) => {
    const delay = `animation-delay:var(--${P}-md,0s)`;
    return (
      `${s} ${part("eye")}{animation:${P}-md-blink 5.4s ease-in-out infinite;${delay}}` +
      `${s} ${part("look")}{animation:${P}-md-look 7s ease-in-out infinite;${delay}}` +
      `${s} ${part("orbit")}{animation:${P}-md-orbit 5s linear infinite;${delay}}` +
      `${s} ${part("tremble")}{animation:${P}-md-tremble .28s steps(1) infinite}` +
      `${s} ${part("brows")}{animation:${P}-md-brow 3.4s ease-in-out infinite;${delay}}` +
      `${s} ${part("mouth")}{animation:${P}-md-talk 1.7s ease-in-out infinite;${delay}}` +
      `${s} ${part("spark")}{animation:${P}-md-spark 1.7s ease-in-out infinite;${delay}}` +
      `${s} ${part("spin")}{animation:${P}-md-spin 9s linear infinite}` +
      `${s} ${part("spin")}[data-dir="1"]{animation-direction:reverse}` +
      `${s} ${part("tear")},${s} ${part("sweat")}{animation:${P}-md-drip 2.5s ease-in infinite;${delay}}` +
      `${s} ${part("glitch")}{animation:${P}-md-glitch 2.4s steps(1) infinite;${delay}}` +
      `${s} ${part("glitch")}[data-dir="1"]{animation-duration:3.1s}` +
      `${s} ${part("tongue")}{animation:${P}-md-lick 1.8s ease-in-out infinite;${delay}}` +
      `${s} ${part("lid")}{animation:${P}-md-lid 6.4s ease-in-out infinite;${delay}}` +
      `${s} ${part("glint")}{animation:${P}-md-glint 3.6s ease-in-out infinite;${delay}}` +
      `${s} ${part("wink")}{animation:${P}-md-wink 4s ease-in-out infinite;${delay}}` +
      `${s} ${part("zzz")}{animation:${P}-md-zzz 2.8s ease-in-out infinite;${delay}}` +
      `${s} ${part("sway")}{animation:${P}-md-sway 4.4s ease-in-out infinite;${delay}}` +
      `${s} ${part("flicker")}{animation:${P}-md-flicker 1.1s ease-in-out infinite;${delay}}` +
      Object.entries(IDLE).map(([id, a]) => `${s}[data-${P}-mood="${id}"] ${part("body")}{animation:${a}}`).join("")
    );
  };
  const reacting = (s: string) =>
    (Object.keys(HOVER) as Hover[]).map((h) => {
      const ids = MOODS.filter((m) => m.hover === h).map((m) => `${s}[data-${P}-mood="${m.id}"]:is(:hover,:focus-visible) ${part("body")}`).join(",");
      return ids ? `${ids}{animation:${P}-hv-${h} ${HOVER_TIMING[h]}}` : "";
    }).join("") +
    // After the hover rules, and doubled so a click wins while the pointer is still over the face.
    `${s}[data-${P}-pop][data-${P}-pop] ${part("body")}{animation:${P}-md-pop .6s ease-out}`;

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
    `@keyframes ${P}-md-blink{0%,92%,100%{transform:scaleY(1)}96%{transform:scaleY(.1)}}` +
    `@keyframes ${P}-md-look{0%,100%{transform:translate(0,0)}25%{transform:translate(-4px,1px)}55%{transform:translate(4px,-1px)}80%{transform:translate(2px,2px)}}` +
    `@keyframes ${P}-md-orbit{0%{transform:translate(0,-4px)}25%{transform:translate(5px,0)}50%{transform:translate(0,4px)}75%{transform:translate(-5px,0)}100%{transform:translate(0,-4px)}}` +
    `@keyframes ${P}-md-tremble{0%{transform:translate(0,0)}33%{transform:translate(-1.5px,1px)}66%{transform:translate(1.5px,-1px)}}` +
    `@keyframes ${P}-md-brow{0%,70%,100%{transform:translateY(0)}78%{transform:translateY(-4px)}86%{transform:translateY(1px)}}` +
    `@keyframes ${P}-md-talk{0%,100%{transform:scaleY(1)}40%{transform:scaleY(.82)}70%{transform:scaleY(1.06)}}` +
    `@keyframes ${P}-md-spark{0%,100%{transform:scale(1) rotate(0)}50%{transform:scale(.8) rotate(14deg)}}` +
    `@keyframes ${P}-md-spin{to{transform:rotate(360deg)}}` +
    `@keyframes ${P}-md-drip{0%,50%{transform:translateY(0);opacity:1}100%{transform:translateY(14px);opacity:0}}` +
    `@keyframes ${P}-md-glitch{0%,100%{transform:translate(0,0)}22%{transform:translate(-5px,0)}30%{transform:translate(4px,1px)}31%{transform:translate(0,0)}64%{transform:translate(6px,-1px)}68%{transform:translate(0,0)}}` +
    `@keyframes ${P}-md-lick{0%,100%{transform:rotate(0)}50%{transform:rotate(-14deg)}}` +
    `@keyframes ${P}-md-lid{0%,100%{transform:scaleY(1)}40%,60%{transform:scaleY(.45)}}` +
    `@keyframes ${P}-md-glint{0%,60%,100%{transform:translateX(0);opacity:.3}80%{transform:translateX(14px);opacity:.55}}` +
    `@keyframes ${P}-md-wink{0%,86%,100%{transform:scaleY(1)}92%{transform:scaleY(.2)}}` +
    `@keyframes ${P}-md-pop{0%{transform:scale(1)}25%{transform:translateY(-16px) scale(.93,1.1)}55%{transform:translateY(2px) scale(1.1,.9)}80%{transform:scale(.98,1.02)}100%{transform:scale(1)}}` +
    `@keyframes ${P}-md-sway{0%,100%{transform:rotate(-2.5deg)}50%{transform:rotate(2.5deg)}}` +
    `@keyframes ${P}-md-flicker{0%,100%{transform:scale(1,1) skewX(0)}30%{transform:scale(.97,1.05) skewX(-3deg)}65%{transform:scale(1.03,.96) skewX(3deg)}}` +
    `@keyframes ${P}-md-zzz{0%{opacity:0;transform:translate(0,6px)}35%{opacity:1}100%{opacity:0;transform:translate(5px,-8px)}}` +
    `@keyframes ${P}-md-rage{0%{transform:translate(0,0)}33%{transform:translate(-1.5px,1px)}66%{transform:translate(1.5px,-1px)}}` +
    `@keyframes ${P}-md-breathe{0%,100%{transform:scale(1)}50%{transform:scale(1.035)}}` +
    (Object.keys(HOVER) as Hover[]).map((h) => `@keyframes ${P}-hv-${h}{${HOVER[h]}}`).join("")
  );
}

export const moodsCssForMotion = (motion: AvatarMotion): string => buildMoodsStylesheet({ motions: motion === "off" ? [] : [motion] });

/** A mood as an SVG string. */
export function renderMoodsSvg({ size = 40, embedStyles = true, nonce, ...options }: RenderMoodsOptions = {}): string {
  const built = buildMoodsSvg(options);
  const sized = escapeXml(String(size));
  const label = built.titleText ? escapeXml(built.titleText) : "";
  const a11y = label ? ` role="img" aria-label="${label}"` : ' aria-hidden="true"';
  const data = Object.entries(built.dataAttributes).map(([k, v]) => ` ${k}="${v}"`).join("");
  const style = embedStyles ? `<style${nonce ? ` nonce="${escapeXml(nonce)}"` : ""}>${moodsCssForMotion(built.motion)}</style>` : "";
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${built.viewBox}" width="${sized}" height="${sized}" fill="none"${a11y}${data}>${label ? `<title>${label}</title>` : ""}${style}${built.innerMarkup}</svg>`;
}
