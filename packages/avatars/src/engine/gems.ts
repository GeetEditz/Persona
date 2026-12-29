/**
 * Gems: twenty cut stones, lit from one side. Nothing is drawn by hand: each outline is a handful of points, the
 * cut (brilliant, step or cabochon) turns it into facets, and every facet is shaded by how it faces the light.
 * Light slides across the stone, a ring of facets flashes, and in an interactive gem the highlight follows the
 * pointer. Plain SVG and CSS, so it needs no script and no client component to draw.
 */
import { BRAND } from "../brand.js";
import { escapeXml } from "./color.js";
import { hashSeed, rendezvous } from "./hash.js";
import type { AvatarMotion } from "./types.js";

const P = BRAND.prefix;
type Pt = [number, number];
const MOTIONS: readonly AvatarMotion[] = ["auto", "hover", "always", "off"];

// ---- colour -------------------------------------------------------------------------------------------------
import { luma, mix, shade, tone } from "./tone.js";

export const GEM_PALETTES = ["natural", "soft", "deep", "mono"] as const;
export type GemPalette = (typeof GEM_PALETTES)[number];
export const GEM_TILES = ["none", "circle", "squircle", "square"] as const;
export type GemTile = (typeof GEM_TILES)[number];

/** The colour a stone wears in a palette: natural is as cut. */
export const tint = (hex: string, palette: GemPalette): string => tone(hex, palette);

// ---- geometry -----------------------------------------------------------------------------------------------
const n1 = (n: number) => String(Math.round(n * 10) / 10);
const pts = (a: Pt[]) => a.map(([x, y]) => `${n1(x)},${n1(y)}`).join(" ");
const CY = 76;
const R = 54;
const px = ([x, y]: Pt): Pt => [80 + x * R, CY + y * R];

/** Centre a set of points and scale them so the longer side is two units across. */
function fit(p: Pt[]): Pt[] {
  const xs = p.map((a) => a[0]);
  const ys = p.map((a) => a[1]);
  const [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
  const s = 2 / Math.max(x1 - x0, y1 - y0);
  return p.map(([x, y]) => [(x - (x0 + x1) / 2) * s, (y - (y0 + y1) / 2) * s]);
}
const turn = (p: Pt[], deg: number): Pt[] => {
  const a = (deg * Math.PI) / 180;
  const [c, s] = [Math.cos(a), Math.sin(a)];
  return p.map(([x, y]) => [x * c - y * s, x * s + y * c]);
};
const ring = (n: number, off: number, rx = 1, ry = 1): Pt[] =>
  Array.from({ length: n }, (_, i) => { const a = ((off + (i * 360) / n) * Math.PI) / 180; return [Math.cos(a) * rx, Math.sin(a) * ry] as Pt; });
const superellipse = (n: number, exp: number, off: number): Pt[] =>
  Array.from({ length: n }, (_, i) => {
    const a = ((off + (i * 360) / n) * Math.PI) / 180;
    const [c, s] = [Math.cos(a), Math.sin(a)];
    return [Math.sign(c) * Math.abs(c) ** (2 / exp), Math.sign(s) * Math.abs(s) ** (2 / exp)] as Pt;
  });

const OUTLINES: Record<string, () => Pt[]> = {
  round: () => ring(12, -75),
  oval: () => ring(12, -90, 0.76, 1),
  tilted: () => turn(ring(12, -90, 0.74, 1), 38),
  cushion: () => superellipse(12, 3.4, -75),
  princess: () => superellipse(8, 9, -135),
  hexagon: () => ring(6, -90, 0.92, 1),
  trillion: () => [[0, -1], [0.5, -0.1], [0.87, 0.5], [0, 0.62], [-0.87, 0.5], [-0.5, -0.1]],
  pear: () => Array.from({ length: 12 }, (_, i) => { const t = (i / 12) * Math.PI * 2; return [(0.24 + 0.62 * Math.sin(t / 2) ** 2) * Math.sin(t), -Math.cos(t)] as Pt; }),
  marquise: () => Array.from({ length: 12 }, (_, i) => { const t = (i / 12) * Math.PI * 2; return [0.64 * Math.sin(t) * Math.abs(Math.sin(t)), -Math.cos(t)] as Pt; }),
  emerald: () => [[-0.34, -0.9], [0.34, -0.9], [0.62, -0.62], [0.62, 0.62], [0.34, 0.9], [-0.34, 0.9], [-0.62, 0.62], [-0.62, -0.62]],
  emeraldWide: () => turn([[-0.34, -0.9], [0.34, -0.9], [0.62, -0.62], [0.62, 0.62], [0.34, 0.9], [-0.34, 0.9], [-0.62, 0.62], [-0.62, -0.62]], 90),
  flatHex: () => ring(6, 0, 1, 0.86),
  square: () => [[-0.8, -0.8], [0.8, -0.8], [0.8, 0.8], [-0.8, 0.8]],
  asscher: () => [[-0.45, -0.85], [0.45, -0.85], [0.85, -0.45], [0.85, 0.45], [0.45, 0.85], [-0.45, 0.85], [-0.85, 0.45], [-0.85, -0.45]],
};

// ---- facets -------------------------------------------------------------------------------------------------
interface Facet { p: Pt[]; fill: string; flash?: boolean }
const LIGHT: Pt = [-0.55, -0.83];
const clamp = (t: number) => Math.max(-1, Math.min(1, t));
/** How much light a facet catches: how far its centre leans toward the light, plus a bias for the kind of facet. */
function lit(p: Pt[], bias: number, alt = 0): number {
  const cx = p.reduce((s, a) => s + a[0], 0) / p.length;
  const cy = p.reduce((s, a) => s + a[1], 0) / p.length;
  const m = Math.hypot(cx, cy) || 1;
  return clamp(((cx * LIGHT[0] + cy * LIGHT[1]) / m) * 0.85 + bias + alt);
}

/** Round brilliant style: a table, star facets round it, and kites and girdle facets out to the edge. */
function brilliant(base: string, outline: Pt[]) {
  const N = outline.length;
  const O = outline;
  const T = O.map(([x, y]): Pt => [x * 0.42, y * 0.42]);
  const M = O.map((p, i): Pt => { const q = O[(i + 1) % N]; return [((p[0] + q[0]) / 2) * 0.68, ((p[1] + q[1]) / 2) * 0.68]; });
  const facets: Facet[] = [];
  for (let i = 0; i < N; i++) {
    const j = (i + 1) % N;
    const h = (i + N - 1) % N;
    const alt = i % 2 ? 0.1 : -0.1;
    const star = [T[i], T[j], M[i]];
    const kite = [T[i], M[h], O[i], M[i]];
    const girdle = [O[i], M[i], O[j]];
    facets.push({ p: star, fill: shade(base, lit(star, 0.2)), flash: true });
    facets.push({ p: kite, fill: shade(base, lit(kite, 0.02, alt)) });
    facets.push({ p: girdle, fill: shade(base, lit(girdle, -0.12, -alt)) });
  }
  return { facets, table: T, tableFill: shade(base, 0.3) };
}

/** Step cut: rings of long, flat facets stepping down to the table, like an emerald. */
function step(base: string, outline: Pt[]) {
  const N = outline.length;
  const scales = [1, 0.77, 0.55, 0.34];
  const rings = scales.map((s) => outline.map(([x, y]): Pt => [x * s, y * s]));
  const facets: Facet[] = [];
  for (let k = 0; k < scales.length - 1; k++) {
    for (let i = 0; i < N; i++) {
      const j = (i + 1) % N;
      const quad = [rings[k][i], rings[k][j], rings[k + 1][j], rings[k + 1][i]];
      facets.push({ p: quad, fill: shade(base, lit(quad, 0.02 + k * 0.1, i % 2 ? 0.05 : -0.05)), flash: k === 0 });
    }
  }
  return { facets, table: rings[scales.length - 1], tableFill: shade(base, 0.28) };
}

/** The old diamond icon, seen from the side: a crown above the girdle, a pavilion below. */
function classic(base: string) {
  const G1: Pt = [20, 62], G2: Pt = [140, 62], T1: Pt = [52, 36], T2: Pt = [108, 36];
  const a: Pt = [50, 62], b: Pt = [80, 62], c: Pt = [110, 62], K: Pt = [80, 134];
  const f = (p: Pt[], t: number, flash = false): Facet => ({ p, fill: shade(base, t), flash });
  return [
    f([G1, T1, a], 0.28, true), f([T1, a, b], 0.6, true), f([T1, T2, b], 0.88, true), f([T2, b, c], 0.42, true), f([T2, c, G2], 0.04, true),
    f([G1, a, K], -0.08), f([a, b, K], 0.2), f([b, c, K], -0.28), f([c, G2, K], -0.58),
  ];
}

// ---- the twenty ---------------------------------------------------------------------------------------------
type Cut = "brilliant" | "step" | "cabochon" | "classic";
type Extra = "opal" | "moon" | "pearl" | "turquoise" | "jade";
interface GemDef { id: string; name: string; set: "brilliant" | "step" | "cabochon"; colour: string; cut: Cut; shape: string; note: string; extra?: Extra }

/** Cabochons are smooth domes, so they are an ellipse and a tilt rather than an outline of points. */
const DOMES: Record<string, { cx: number; cy: number; rx: number; ry: number; rot: number }> = {
  oval: { cx: 80, cy: 80, rx: 54, ry: 44, rot: 0 },
  round: { cx: 80, cy: 78, rx: 48, ry: 48, rot: 0 },
  pearl: { cx: 80, cy: 80, rx: 42, ry: 42, rot: 0 },
  slant: { cx: 80, cy: 80, rx: 52, ry: 38, rot: -22 },
  tall: { cx: 80, cy: 80, rx: 40, ry: 52, rot: 16 },
};

export const GEMS: readonly GemDef[] = [
  { id: "ruby", name: "Ruby", set: "brilliant", colour: "#E5173F", cut: "brilliant", shape: "round", note: "A round brilliant that flashes red." },
  { id: "sapphire", name: "Sapphire", set: "brilliant", colour: "#1F55E0", cut: "brilliant", shape: "oval", note: "A deep blue oval." },
  { id: "citrine", name: "Citrine", set: "brilliant", colour: "#F7B500", cut: "brilliant", shape: "cushion", note: "A warm yellow cushion cut." },
  { id: "amethyst", name: "Amethyst", set: "brilliant", colour: "#9B4DDB", cut: "brilliant", shape: "pear", note: "A purple pear." },
  { id: "peridot", name: "Peridot", set: "brilliant", colour: "#8FD43A", cut: "brilliant", shape: "hexagon", note: "A lime green hexagon." },
  { id: "topaz", name: "Topaz", set: "brilliant", colour: "#22B4EA", cut: "brilliant", shape: "marquise", note: "A bright blue marquise." },
  { id: "garnet", name: "Garnet", set: "brilliant", colour: "#B3202F", cut: "brilliant", shape: "tilted", note: "A dark red oval, cut on a slant." },
  { id: "tanzanite", name: "Tanzanite", set: "brilliant", colour: "#5B3FD6", cut: "brilliant", shape: "trillion", note: "An indigo triangle with curved sides." },
  { id: "spinel", name: "Spinel", set: "brilliant", colour: "#FF6A3D", cut: "brilliant", shape: "princess", note: "A coral square, cut sharp." },
  { id: "diamond", name: "Diamond", set: "brilliant", colour: "#CFE3FF", cut: "classic", shape: "classic", note: "The classic ice-white stone, seen from the side." },
  { id: "emerald", name: "Emerald", set: "step", colour: "#14A35B", cut: "step", shape: "emerald", note: "Green, in the step cut it is named for." },
  { id: "aquamarine", name: "Aquamarine", set: "step", colour: "#6FD6EA", cut: "step", shape: "emeraldWide", note: "Pale sea blue, cut wide." },
  { id: "tourmaline", name: "Tourmaline", set: "step", colour: "#1BB39A", cut: "step", shape: "flatHex", note: "A teal hexagon in steps." },
  { id: "onyx", name: "Onyx", set: "step", colour: "#262631", cut: "step", shape: "square", note: "Black glass, cut square." },
  { id: "smoky", name: "Smoky quartz", set: "step", colour: "#94705A", cut: "step", shape: "asscher", note: "A brown octagon with deep steps." },
  { id: "opal", name: "Opal", set: "cabochon", colour: "#EEEBF8", cut: "cabochon", shape: "oval", extra: "opal", note: "Milky white with colours that drift." },
  { id: "moonstone", name: "Moonstone", set: "cabochon", colour: "#D5E2F8", cut: "cabochon", shape: "round", extra: "moon", note: "A pale dome with a blue sheen that moves." },
  { id: "pearl", name: "Pearl", set: "cabochon", colour: "#F3E7DF", cut: "cabochon", shape: "pearl", extra: "pearl", note: "A soft round pearl." },
  { id: "turquoise", name: "Turquoise", set: "cabochon", colour: "#2FC4B2", cut: "cabochon", shape: "slant", extra: "turquoise", note: "Blue green, with dark veins." },
  { id: "jade", name: "Jade", set: "cabochon", colour: "#5CBA8B", cut: "cabochon", shape: "tall", extra: "jade", note: "Smooth green, with pale bands." },
];
export type GemId = (typeof GEMS)[number]["id"];

export interface GemsOptions {
  /** Seed: the same name always gives the same stone. */
  name?: string;
  /** Pin one: "gems/ruby" or "ruby". */
  avatar?: `gems/${string}` | (string & {});
  motion?: AvatarMotion;
  /** Set the stone on a tile. The default is none: just the stone and its glow. */
  tile?: GemTile;
  /** Wear a different set of colours. */
  palette?: GemPalette;
  /** Accessible name; `true` uses the name or the stone's. */
  title?: boolean | string;
}
export interface RenderGemsOptions extends GemsOptions {
  size?: number | string;
  /** Set false for strict CSP and load styles/gems.css instead. */
  embedStyles?: boolean;
  nonce?: string;
}

export function resolveGem({ name, avatar }: GemsOptions = {}) {
  const wanted = avatar?.trim().toLowerCase().replace("gems/", "");
  const pinned = GEMS.find((g) => g.id === wanted);
  const seed = name?.trim() || BRAND.name;
  const gem = pinned ?? GEMS.find((g) => g.id === rendezvous(seed, "gems", Object.fromEntries(GEMS.map((x) => [x.id, 1]))))!;
  return { ...gem, seed };
}

// ---- drawing ------------------------------------------------------------------------------------------------
const star = (s: number) => `M0 ${-s}C${n1(s * 0.1)} ${n1(-s * 0.2)} ${n1(s * 0.2)} ${n1(-s * 0.1)} ${s} 0C${n1(s * 0.2)} ${n1(s * 0.1)} ${n1(s * 0.1)} ${n1(s * 0.2)} 0 ${s}C${n1(-s * 0.1)} ${n1(s * 0.2)} ${n1(-s * 0.2)} ${n1(s * 0.1)} ${-s} 0C${n1(-s * 0.2)} ${n1(-s * 0.1)} ${n1(-s * 0.1)} ${n1(-s * 0.2)} 0 ${-s}Z`;
const SPARKS: [number, number, number][] = [[30, 30, 10], [133, 42, 7], [124, 124, 8]];

function drawFaceted(gem: GemDef, c: string, uid: string) {
  let facets: Facet[];
  let table: Pt[] | undefined;
  let tableFill = "";
  let outline: Pt[];
  if (gem.cut === "classic") {
    facets = classic(c);
    outline = [[20, 62], [52, 36], [108, 36], [140, 62], [80, 134]];
  } else {
    const o = fit(OUTLINES[gem.shape]());
    const built = gem.cut === "step" ? step(c, o) : brilliant(c, o);
    facets = built.facets.map((f) => ({ ...f, p: f.p.map(px) }));
    table = built.table.map(px);
    tableFill = built.tableFill;
    outline = o.map(px);
  }
  const poly = (p: Pt[], extra: string) => `<polygon points="${pts(p)}" ${extra}/>`;
  const edge = `stroke="#FFFFFF" stroke-opacity=".2" stroke-width=".6" stroke-linejoin="round"`;
  const body =
    facets.map((f) => poly(f.p, `fill="${f.fill}" ${edge}`)).join("") +
    (table ? poly(table, `fill="${tableFill}" ${edge}`) + poly(table, `fill="url(#${uid}t)"`) : "");
  const flash = facets.filter((f) => f.flash).map((f, i) => poly(f.p, `data-part="flash" data-i="${i % 12}" fill="#FFFFFF" opacity="0"`)).join("");
  return { body, flash, clip: `<polygon points="${pts(outline)}"/>`, rim: poly(outline, `fill="none" stroke="#FFFFFF" stroke-opacity=".5" stroke-width="1.3" stroke-linejoin="round"`) };
}

function drawDome(gem: GemDef, c: string, uid: string, palette: GemPalette) {
  const d = DOMES[gem.shape];
  const at = (x: number, y: number) => `cx="${x}" cy="${y}"`;
  const ell = `<ellipse ${at(d.cx, d.cy)} rx="${d.rx}" ry="${d.ry}"${d.rot ? ` transform="rotate(${d.rot} ${d.cx} ${d.cy})"` : ""}`;
  const t = (hex: string) => tint(hex, palette);
  let inner = "";
  if (gem.extra === "opal") {
    inner = ([[-16, -10, 26, 17, "#FF6BB5"], [20, 12, 28, 17, "#3FD0FF"], [-4, 22, 22, 13, "#7CF0A6"], [24, -18, 18, 14, "#FFD15C"], [-26, 14, 16, 12, "#A78BFF"]] as const)
      .map(([dx, dy, rx, ry, k], i) => `<ellipse data-part="drift" data-i="${i}" cx="${d.cx + dx}" cy="${d.cy + dy}" rx="${rx}" ry="${ry}" fill="${t(k)}" opacity=".55"/>`).join("");
  } else if (gem.extra === "moon") {
    inner = `<ellipse data-part="drift" data-i="0" cx="${d.cx + 14}" cy="${d.cy + 12}" rx="40" ry="26" fill="${t("#5F8BFF")}" opacity=".4"/><ellipse data-part="drift" data-i="1" cx="${d.cx + 6}" cy="${d.cy + 4}" rx="24" ry="14" fill="#FFFFFF" opacity=".28"/>`;
  } else if (gem.extra === "pearl") {
    inner = `<ellipse data-part="drift" data-i="0" cx="${d.cx + 14}" cy="${d.cy + 14}" rx="30" ry="26" fill="${t("#FFB8D0")}" opacity=".32"/><ellipse data-part="drift" data-i="1" cx="${d.cx - 14}" cy="${d.cy + 18}" rx="22" ry="14" fill="${t("#B8E4FF")}" opacity=".22"/>`;
  } else if (gem.extra === "turquoise") {
    const k = shade(c, -0.55);
    inner = `<g fill="none" stroke="${k}" stroke-width="1.7" stroke-linecap="round" opacity=".6"><path d="M${d.cx - 46} ${d.cy - 8}Q${d.cx - 22} ${d.cy - 26} ${d.cx - 4} ${d.cy - 8}T${d.cx + 30} ${d.cy - 4}"/><path d="M${d.cx - 30} ${d.cy + 18}Q${d.cx - 8} ${d.cy + 4} ${d.cx + 12} ${d.cy + 20}T${d.cx + 44} ${d.cy + 12}"/><path d="M${d.cx + 4} ${d.cy - 30}Q${d.cx + 14} ${d.cy - 14} ${d.cx + 2} ${d.cy + 2}"/></g>`;
  } else if (gem.extra === "jade") {
    inner = `<g fill="none" stroke="${shade(c, 0.6)}" stroke-width="6" stroke-linecap="round" opacity=".3"><path d="M${d.cx - 34} ${d.cy - 8}Q${d.cx} ${d.cy - 30} ${d.cx + 34} ${d.cy - 6}"/><path d="M${d.cx - 36} ${d.cy + 18}Q${d.cx - 4} ${d.cy + 2} ${d.cx + 34} ${d.cy + 22}"/></g>`;
  }
  const hx0 = d.cx - d.rx * 0.36;
  const hy0 = d.cy - d.ry * 0.42;
  const base = `${ell} fill="url(#${uid}b)"/>`;
  const rim = `${ell} fill="none" stroke="${shade(c, -0.7)}" stroke-opacity=".55" stroke-width="1.4"/>`;
  const spec =
    `<ellipse cx="${n1(hx0)}" cy="${n1(hy0)}" rx="${n1(d.rx * 0.26)}" ry="${n1(d.ry * 0.14)}" transform="rotate(-28 ${n1(hx0)} ${n1(hy0)})" fill="#FFFFFF" fill-opacity=".82"/>` +
    `<circle cx="${n1(hx0 + d.rx * 0.34)}" cy="${n1(hy0 + d.ry * 0.28)}" r="${n1(Math.min(d.rx, d.ry) * 0.06)}" fill="#FFFFFF" fill-opacity=".7"/>` +
    `<path d="M${n1(d.cx + d.rx * 0.3)} ${n1(d.cy + d.ry * 0.78)}Q${n1(d.cx + d.rx * 0.74)} ${n1(d.cy + d.ry * 0.5)} ${n1(d.cx + d.rx * 0.84)} ${n1(d.cy + d.ry * 0.1)}" stroke="#FFFFFF" stroke-opacity=".28" stroke-width="3" stroke-linecap="round" fill="none"/>`;
  return { body: `${base}<g clip-path="url(#${uid}c)">${inner}</g>${rim}` + spec, flash: "", clip: `${ell}/>`, rim: "" };
}

export function buildGemsSvg(options: GemsOptions = {}) {
  const gem = resolveGem(options);
  const motion = MOTIONS.includes(options.motion!) ? options.motion! : "auto";
  const palette = GEM_PALETTES.includes(options.palette!) ? options.palette! : "natural";
  const tile = GEM_TILES.includes(options.tile!) ? options.tile! : "none";
  const c = tint(gem.colour, palette);
  const uid = `${P}-gm-${gem.id}-${palette}`;
  const dome = gem.cut === "cabochon";
  const drawn = dome ? drawDome(gem, c, uid, palette) : drawFaceted(gem, c, uid);

  const defs =
    `<clipPath id="${uid}c">${drawn.clip}</clipPath>` +
    `<radialGradient id="${uid}h" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="${c}" stop-opacity=".5"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></radialGradient>` +
    `<radialGradient id="${uid}l" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#FFFFFF" stop-opacity=".42"/><stop offset="1" stop-color="#FFFFFF" stop-opacity="0"/></radialGradient>` +
    `<linearGradient id="${uid}g" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#FFFFFF" stop-opacity="0"/><stop offset=".5" stop-color="#FFFFFF" stop-opacity=".7"/><stop offset="1" stop-color="#FFFFFF" stop-opacity="0"/></linearGradient>` +
    (dome
      ? `<radialGradient id="${uid}b" cx="36%" cy="30%" r="78%"><stop offset="0" stop-color="${shade(c, 0.5)}"/><stop offset=".5" stop-color="${c}"/><stop offset="1" stop-color="${shade(c, -0.5)}"/></radialGradient>`
      : `<linearGradient id="${uid}t" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FFFFFF" stop-opacity=".6"/><stop offset="1" stop-color="#FFFFFF" stop-opacity="0"/></linearGradient>`);

  const sparks = SPARKS.map(([x, y, s], i) => `<g transform="translate(${x} ${y})"><path data-part="twinkle" data-i="${i}" d="${star(s)}" fill="#FFFFFF"/></g>`).join("");
  const sheen =
    `<g clip-path="url(#${uid}c)">` +
    `<circle data-part="light" cx="62" cy="56" r="36" fill="url(#${uid}l)"/>` +
    `<g transform="rotate(22 80 80)"><rect data-part="glint" x="-80" y="-30" width="34" height="220" fill="url(#${uid}g)"/></g>` +
    `</g>`;
  const gemArt =
    `<ellipse data-part="shadow" cx="80" cy="146" rx="38" ry="5" fill="#000000" opacity=".3"/>` +
    `<circle cx="80" cy="80" r="66" fill="url(#${uid}h)"/>` +
    `<g data-part="body">${drawn.body}${drawn.flash}${sheen}${drawn.rim}</g>` +
    sparks;

  const tileFill = luma(c) < 70 ? "#3B3B4A" : mix(c, "#000000", 0.8);
  const tileShape = {
    none: "",
    circle: `<circle cx="80" cy="80" r="76" fill="${tileFill}"/>`,
    squircle: `<rect x="6" y="6" width="148" height="148" rx="42" fill="${tileFill}"/>`,
    square: `<rect x="4" y="4" width="152" height="152" rx="30" fill="${tileFill}"/>`,
  }[tile];
  const art = tile === "none" ? gemArt : `<g transform="translate(80 83) scale(.72) translate(-80 -80)">${gemArt}</g>`;

  const data = `data-${P}`;
  const dataAttributes: Record<string, string> = {
    [data]: "gems",
    [`${data}-gem`]: gem.id,
    [`${data}-motion`]: motion,
    [`${data}-phase`]: String(hashSeed(`${gem.seed}::${gem.id}::phase`) % 6),
  };
  const titleText = typeof options.title === "string" ? options.title.trim() || undefined : options.title === true ? options.name?.trim() || gem.name : undefined;
  return { gem, viewBox: "0 0 160 160", motion, dataAttributes, innerMarkup: `<defs>${defs}</defs>${tileShape}${art}`, titleText };
}

// ---- motion -------------------------------------------------------------------------------------------------
/** The rules for Gems: a slow bob, a glint that sweeps across, a ring of flashing facets, twinkles, and a turn on hover. */
export function buildGemsStylesheet({ motions = ["auto", "hover", "always"] }: { motions?: readonly AvatarMotion[] } = {}): string {
  const R = `[data-${P}="gems"]`;
  const part = (n: string) => `[data-part="${n}"]`;
  const motion = (m: string) => `[data-${P}-motion="${m}"]`;
  const css =
    `${R}{overflow:visible;-webkit-tap-highlight-color:transparent}` +
    `${R} [data-part]{transform-box:fill-box;transform-origin:center}` +
    // An interactive gem leans toward the pointer and the light follows it: the tracker writes -1 to 1.
    `${R} ${part("body")}{transform-box:view-box;transform-origin:80px 100px;translate:calc(var(--${P}-nx,0)*3px) calc(var(--${P}-ny,0)*2px);rotate:calc(var(--${P}-nx,0)*4deg)}` +
    `${R} ${part("light")}{translate:calc(var(--${P}-nx,0)*34px) calc(var(--${P}-ny,0)*26px)}` +
    `${R}[data-${P}-interactive]{cursor:pointer}` +
    [0, 1, 2, 3, 4, 5].map((i) => `${R}[data-${P}-phase="${i}"]{--${P}-gm:-${(i * 0.9).toFixed(2)}s}`).join("");

  const looping = (s: string) => {
    const delay = `animation-delay:var(--${P}-gm,0s)`;
    return (
      `${s} ${part("body")}{animation:${P}-gm-bob 5.2s ease-in-out infinite;${delay}}` +
      `${s} ${part("shadow")}{animation:${P}-gm-shadow 5.2s ease-in-out infinite;${delay}}` +
      `${s} ${part("flash")}{animation:${P}-gm-flash 3.6s ease-in-out infinite}` +
      `${s} ${part("glint")}{animation:${P}-gm-glint 5s ease-in-out infinite;${delay}}` +
      `${s} ${part("twinkle")}{animation:${P}-gm-twinkle 3.2s ease-in-out infinite}` +
      `${s} ${part("drift")}{animation:${P}-gm-drift 8s ease-in-out infinite alternate}` +
      Array.from({ length: 12 }, (_, i) =>
        `${s} ${part("flash")}[data-i="${i}"]{animation-delay:${(i * 0.3).toFixed(2)}s}` +
        `${s} ${part("twinkle")}[data-i="${i}"]{animation-delay:${(i * 0.95).toFixed(2)}s}` +
        `${s} ${part("drift")}[data-i="${i}"]{animation-delay:-${(i * 1.7).toFixed(2)}s}`).join("")
    );
  };
  const reacting = (s: string) =>
    `${s}:is(:hover,:focus-visible) ${part("body")}{animation:${P}-gm-turn .9s ease-in-out infinite}` +
    `${s}:is(:hover,:focus-visible) ${part("glint")}{animation:${P}-gm-glint 1.1s ease-in-out infinite}` +
    `${s}:is(:hover,:focus-visible) ${part("twinkle")}{animation-duration:1.1s}` +
    `${s}[data-${P}-pop][data-${P}-pop] ${part("body")}{animation:${P}-gm-pop .6s ease-out}`;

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
    `@keyframes ${P}-gm-bob{0%,100%{transform:translateY(0)}50%{transform:translateY(-3px)}}` +
    `@keyframes ${P}-gm-shadow{0%,100%{transform:scaleX(1);opacity:.3}50%{transform:scaleX(.9);opacity:.2}}` +
    `@keyframes ${P}-gm-flash{0%,66%,100%{opacity:0}80%{opacity:.62}}` +
    `@keyframes ${P}-gm-glint{0%,52%{transform:translateX(0)}88%,100%{transform:translateX(250px)}}` +
    `@keyframes ${P}-gm-twinkle{0%,100%{transform:scale(0) rotate(0);opacity:0}50%{transform:scale(1) rotate(45deg);opacity:1}}` +
    `@keyframes ${P}-gm-drift{0%{transform:translate(-7px,3px) scale(.9)}100%{transform:translate(7px,-3px) scale(1.12)}}` +
    `@keyframes ${P}-gm-turn{0%,100%{transform:scale(1)}30%{transform:scale(.84,1.05) rotate(-4deg)}65%{transform:scale(1.1,.97) rotate(3deg)}}` +
    `@keyframes ${P}-gm-pop{0%{transform:scale(1)}30%{transform:translateY(-12px) scale(1.12) rotate(-6deg)}65%{transform:translateY(2px) scale(.96) rotate(3deg)}100%{transform:scale(1)}}`
  );
}
export const gemsCssForMotion = (motion: AvatarMotion): string => buildGemsStylesheet({ motions: motion === "off" ? [] : [motion] });

/** A gem as an SVG string. */
export function renderGemsSvg({ size = 40, embedStyles = true, nonce, ...options }: RenderGemsOptions = {}): string {
  const built = buildGemsSvg(options);
  const sized = escapeXml(String(size));
  const label = built.titleText ? escapeXml(built.titleText) : "";
  const a11y = label ? ` role="img" aria-label="${label}"` : ' aria-hidden="true"';
  const data = Object.entries(built.dataAttributes).map(([k, v]) => ` ${k}="${v}"`).join("");
  const style = embedStyles ? `<style${nonce ? ` nonce="${escapeXml(nonce)}"` : ""}>${gemsCssForMotion(built.motion)}</style>` : "";
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${built.viewBox}" width="${sized}" height="${sized}" fill="none"${a11y}${data}>${label ? `<title>${label}</title>` : ""}${style}${built.innerMarkup}</svg>`;
}
