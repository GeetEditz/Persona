/**
 * Planets: twenty worlds, lit from the upper left. Each is a sphere with a gradient body, bands of cloud that
 * flow across it, an optional storm, a shadow on the far side and a glowing rim of atmosphere. Some have a ring
 * or a moon. Plain SVG and CSS, so it needs no script and no client component to draw.
 */
import { BRAND } from "../brand.js";
import { escapeXml } from "./color.js";
import { hashSeed, rendezvous } from "./hash.js";
import { luma, mix, tone } from "./tone.js";
import type { AvatarMotion } from "./types.js";

const P = BRAND.prefix;
const MOTIONS: readonly AvatarMotion[] = ["auto", "hover", "always", "off"];

export const PLANET_PALETTES = ["natural", "soft", "deep", "mono"] as const;
export type PlanetPalette = (typeof PLANET_PALETTES)[number];
export const PLANET_TILES = ["none", "circle", "squircle", "square"] as const;
export type PlanetTile = (typeof PLANET_TILES)[number];
/** The colour a world wears in a palette: natural is as formed. */
export const planetTint = (hex: string, palette: PlanetPalette): string => tone(hex, palette);

/** A band of cloud: height, colour, thickness, opacity, and how much it waves. */
type Band = [y: number, c: string, w: number, a: number, amp: number];
interface PlanetDef {
  id: string; name: string; set: "giants" | "oceans" | "embers" | "strange"; colour: string; note: string;
  base: [string, string, string]; bands: Band[]; glow: string;
  storm?: { x: number; y: number; r: number; c: string }; ring?: string; moon?: string;
}

export const PLANETS: readonly PlanetDef[] = [
  { id: "aurelia", name: "Aurelia", set: "giants", colour: "#E8A04A", base: ["#FFE2A8", "#E8A04A", "#7A3B1C"], glow: "#FFB45A", note: "A gas giant striped in amber, with a red storm.",
    bands: [[52, "#FFF3D0", 9, 0.5, 4], [74, "#B8641F", 12, 0.55, 6], [96, "#FFD28A", 8, 0.5, 5], [112, "#6A2E12", 10, 0.5, 4]], storm: { x: 98, y: 92, r: 9, c: "#C2411C" } },
  { id: "brume", name: "Brume", set: "giants", colour: "#A98BFF", base: ["#E9DDFF", "#A98BFF", "#3B2A8C"], glow: "#B79BFF", note: "Lavender haze over deep violet.",
    bands: [[56, "#FFFFFF", 8, 0.4, 5], [78, "#6B4BE0", 12, 0.5, 6], [100, "#D8C8FF", 8, 0.45, 5]] },
  { id: "cinder", name: "Cinder", set: "giants", colour: "#E5502A", base: ["#FFB28A", "#E5502A", "#5A1208"], glow: "#FF6A3A", note: "A burnt orange giant with a great storm.",
    bands: [[50, "#FFD0A8", 8, 0.45, 4], [72, "#8A1E0A", 13, 0.55, 7], [96, "#FF8A5A", 9, 0.5, 5], [114, "#40080A", 9, 0.5, 4]], storm: { x: 70, y: 98, r: 11, c: "#FF3B1A" } },
  { id: "halcyon", name: "Halcyon", set: "giants", colour: "#38C9B8", base: ["#C8FFF4", "#38C9B8", "#0B4A5A"], glow: "#6CF0DA", note: "Teal bands and a pale ring.",
    bands: [[54, "#FFFFFF", 8, 0.45, 5], [76, "#1A8F9C", 12, 0.5, 6], [98, "#9AF0E0", 9, 0.5, 5]], ring: "#BFFAF0" },
  { id: "saffron", name: "Saffron", set: "giants", colour: "#F5B800", base: ["#FFF4B0", "#F5B800", "#8A4A00"], glow: "#FFD24A", note: "Golden stripes and a small moon.",
    bands: [[52, "#FFFFFF", 7, 0.4, 4], [70, "#C27A00", 10, 0.5, 6], [90, "#FFE066", 9, 0.5, 5], [108, "#8A4A00", 10, 0.45, 4]], moon: "#FFF1C0" },
  { id: "fathom", name: "Fathom", set: "oceans", colour: "#1F6FE0", base: ["#7FD0FF", "#1F6FE0", "#06204F"], glow: "#5BB8FF", note: "A water world with a moon.",
    bands: [[60, "#3FE0B0", 10, 0.55, 6], [84, "#FFFFFF", 8, 0.35, 7], [104, "#1B4FB0", 12, 0.5, 5]], moon: "#E0F0FF" },
  { id: "rime", name: "Rime", set: "oceans", colour: "#BFE6FF", base: ["#FFFFFF", "#BFE6FF", "#5E8FC0"], glow: "#CFEFFF", note: "An ice world, white and pale blue.",
    bands: [[58, "#FFFFFF", 10, 0.6, 5], [80, "#8FC0E8", 9, 0.5, 6], [102, "#EAF6FF", 10, 0.6, 5]] },
  { id: "tide", name: "Tide", set: "oceans", colour: "#19B5A5", base: ["#B8FFF0", "#19B5A5", "#05424A"], glow: "#4FF0D0", note: "Aqua seas and a white cyclone.",
    bands: [[56, "#E8FFF8", 8, 0.5, 6], [78, "#0A7F86", 12, 0.5, 7], [100, "#7FFFE0", 8, 0.45, 5]], storm: { x: 90, y: 86, r: 8, c: "#E8FFF8" } },
  { id: "nimbus", name: "Nimbus", set: "oceans", colour: "#C6D2E8", base: ["#FFFFFF", "#C6D2E8", "#5A6A8C"], glow: "#DDE8FF", note: "A world wrapped in thick white cloud.",
    bands: [[52, "#FFFFFF", 11, 0.7, 6], [72, "#8A9AB8", 10, 0.45, 7], [92, "#FFFFFF", 12, 0.65, 6], [112, "#6A7A9C", 8, 0.45, 5]] },
  { id: "kelp", name: "Kelp", set: "oceans", colour: "#3DBB4A", base: ["#C9FF9F", "#3DBB4A", "#0A4A2A"], glow: "#8CF06A", note: "Green seas with a pale cyclone.",
    bands: [[58, "#E8FFCC", 9, 0.5, 6], [82, "#127A3A", 12, 0.55, 7], [104, "#8CE070", 8, 0.5, 5]], storm: { x: 72, y: 90, r: 9, c: "#DFFFC0" } },
  { id: "dusk", name: "Dusk", set: "embers", colour: "#E8704A", base: ["#FFD2B8", "#E8704A", "#4A1A3A"], glow: "#FF8A6A", note: "A world stuck at sunset.",
    bands: [[54, "#FFE8D0", 8, 0.45, 5], [76, "#A8305A", 11, 0.5, 6], [98, "#FF9A70", 9, 0.5, 5], [114, "#3A1030", 8, 0.5, 4]] },
  { id: "pyre", name: "Pyre", set: "embers", colour: "#FF4A1A", base: ["#FFD060", "#FF4A1A", "#2A0508"], glow: "#FF5A1A", note: "Rivers of lava over black rock.",
    bands: [[56, "#FFF0A0", 7, 0.6, 6], [76, "#B01808", 11, 0.6, 8], [96, "#FF9030", 8, 0.6, 6], [114, "#1A0204", 10, 0.6, 5]] },
  { id: "dune", name: "Dune", set: "embers", colour: "#D8A060", base: ["#FFEBC0", "#D8A060", "#6A3A1A"], glow: "#F0C080", note: "Sand and wind, with a small moon.",
    bands: [[58, "#FFF6DC", 8, 0.5, 5], [80, "#9A5A2A", 11, 0.5, 7], [102, "#F0C890", 8, 0.45, 5]], moon: "#FFF0D0" },
  { id: "onyx", name: "Onyx", set: "embers", colour: "#3A3658", base: ["#8A86A8", "#3A3658", "#0A0814"], glow: "#8A80D0", note: "A dark world with a silver ring.",
    bands: [[60, "#B0A8E8", 6, 0.4, 5], [84, "#1A1630", 12, 0.6, 7], [106, "#6A62A0", 7, 0.4, 5]], ring: "#B0A8E8" },
  { id: "gale", name: "Gale", set: "embers", colour: "#6A8CC8", base: ["#D8E8FF", "#6A8CC8", "#1A2A5A"], glow: "#9AB8FF", note: "A grey-blue world with a huge storm.",
    bands: [[54, "#FFFFFF", 8, 0.5, 6], [74, "#3A58A0", 11, 0.5, 7], [96, "#B8D0FF", 8, 0.5, 5], [112, "#1A2A5A", 8, 0.5, 4]], storm: { x: 84, y: 84, r: 13, c: "#FFFFFF" } },
  { id: "mirth", name: "Mirth", set: "strange", colour: "#FF6FC8", base: ["#FFD0F0", "#FF6FC8", "#6A2AA0"], glow: "#FF8AD8", note: "A candy-pink world with a ring.",
    bands: [[56, "#FFFFFF", 9, 0.5, 6], [78, "#7A2AD0", 12, 0.5, 7], [100, "#FFB0E8", 9, 0.5, 5]], ring: "#FFE0F8" },
  { id: "eos", name: "Eos", set: "strange", colour: "#FF9AA8", base: ["#FFF0D0", "#FF9AA8", "#5A3A9A"], glow: "#FFB0B8", note: "Always dawn: cream, rose and violet.",
    bands: [[52, "#FFFFFF", 8, 0.5, 5], [74, "#FF6A8A", 11, 0.5, 6], [96, "#C0A0FF", 9, 0.5, 5]] },
  { id: "lumen", name: "Lumen", set: "strange", colour: "#7AE020", base: ["#E8FF9A", "#7AE020", "#0A3A10"], glow: "#9AFF4A", note: "A neon green world with a bright eye.",
    bands: [[56, "#FFFFFF", 7, 0.5, 6], [78, "#2AA010", 12, 0.55, 7], [100, "#D0FF70", 8, 0.5, 5]], storm: { x: 90, y: 92, r: 8, c: "#FFFFFF" } },
  { id: "ion", name: "Ion", set: "strange", colour: "#6A5BFF", base: ["#B8F8FF", "#6A5BFF", "#120A50"], glow: "#7A8CFF", note: "Electric violet and cyan, with a moon.",
    bands: [[56, "#FFFFFF", 7, 0.5, 6], [76, "#00D0FF", 8, 0.55, 7], [96, "#B8A0FF", 9, 0.5, 5], [112, "#120A50", 8, 0.5, 4]], moon: "#CFF8FF" },
  { id: "jade", name: "Jade", set: "strange", colour: "#3AB080", base: ["#D0FFE0", "#3AB080", "#0A3A30"], glow: "#5AE0A8", note: "A green world with a pale ring.",
    bands: [[58, "#F0FFF4", 8, 0.5, 5], [80, "#1A7A5A", 12, 0.5, 7], [102, "#9AE8C0", 8, 0.45, 5]], ring: "#D0FFE8" },
];
export type PlanetId = (typeof PLANETS)[number]["id"];

export interface PlanetsOptions {
  /** Seed: the same name always gives the same world. */
  name?: string;
  /** Pin one: "planets/aurelia" or "aurelia". */
  avatar?: `planets/${string}` | (string & {});
  motion?: AvatarMotion;
  /** Set the planet on a tile. The default is none: just the planet and its glow. */
  tile?: PlanetTile;
  /** Wear a different set of colours. */
  palette?: PlanetPalette;
  /** Accessible name; `true` uses the name or the planet's. */
  title?: boolean | string;
}
export interface RenderPlanetsOptions extends PlanetsOptions {
  size?: number | string;
  /** Set false for strict CSP and load styles/planets.css instead. */
  embedStyles?: boolean;
  nonce?: string;
}

export function resolvePlanet({ name, avatar }: PlanetsOptions = {}) {
  const wanted = avatar?.trim().toLowerCase().replace("planets/", "");
  const pinned = PLANETS.find((p) => p.id === wanted);
  const seed = name?.trim() || BRAND.name;
  const planet = pinned ?? PLANETS.find((p) => p.id === rendezvous(seed, "planets", Object.fromEntries(PLANETS.map((x) => [x.id, 1]))))!;
  return { ...planet, seed };
}

const f1 = (n: number) => String(Math.round(n * 10) / 10);
const R = 54;
const STARS: [number, number][] = [[22, 30], [138, 26], [144, 98], [20, 112], [76, 12]];

/** A wavy line, long enough to loop: 40 units a wave, so sliding it by 80 lands on itself. */
function wave(y: number, amp: number): string {
  return `M-80 ${y}q20 ${-amp} 40 0` + "t40 0".repeat(7);
}

export function buildPlanetsSvg(options: PlanetsOptions = {}) {
  const planet = resolvePlanet(options);
  const motion = MOTIONS.includes(options.motion!) ? options.motion! : "auto";
  const palette = PLANET_PALETTES.includes(options.palette!) ? options.palette! : "natural";
  const tile = PLANET_TILES.includes(options.tile!) ? options.tile! : "none";
  const t = (hex: string) => planetTint(hex, palette);
  const uid = `${P}-pl-${planet.id}-${palette}`;
  const glow = t(planet.glow);
  const [b0, b1, b2] = planet.base.map(t);

  const defs =
    `<clipPath id="${uid}c"><circle cx="80" cy="80" r="${R}"/></clipPath>` +
    `<radialGradient id="${uid}h" cx="50%" cy="50%" r="50%"><stop offset=".55" stop-color="${glow}" stop-opacity=".45"/><stop offset="1" stop-color="${glow}" stop-opacity="0"/></radialGradient>` +
    `<radialGradient id="${uid}b" cx="36%" cy="30%" r="85%"><stop offset="0" stop-color="${b0}"/><stop offset=".5" stop-color="${b1}"/><stop offset="1" stop-color="${b2}"/></radialGradient>` +
    `<radialGradient id="${uid}s" cx="34%" cy="30%" r="82%"><stop offset=".5" stop-color="#000000" stop-opacity="0"/><stop offset="1" stop-color="#000000" stop-opacity=".62"/></radialGradient>` +
    `<radialGradient id="${uid}r" cx="50%" cy="50%" r="50%"><stop offset=".78" stop-color="${glow}" stop-opacity="0"/><stop offset="1" stop-color="${glow}" stop-opacity=".6"/></radialGradient>` +
    `<radialGradient id="${uid}l" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#FFFFFF" stop-opacity=".5"/><stop offset="1" stop-color="#FFFFFF" stop-opacity="0"/></radialGradient>`;

  const bands = planet.bands.map(([y, c, w, a, amp], i) =>
    `<g data-part="clouds" data-i="${i}"><path d="${wave(y, amp)}" fill="none" stroke="${t(c)}" stroke-width="${w}" stroke-opacity="${a}" stroke-linecap="round"/></g>`).join("");
  const storm = planet.storm
    ? `<g data-part="storm"><ellipse cx="${planet.storm.x}" cy="${planet.storm.y}" rx="${planet.storm.r}" ry="${f1(planet.storm.r * 0.62)}" fill="${t(planet.storm.c)}" fill-opacity=".85"/>` +
      `<ellipse cx="${planet.storm.x}" cy="${planet.storm.y}" rx="${f1(planet.storm.r * 0.62)}" ry="${f1(planet.storm.r * 0.36)}" fill="none" stroke="#FFFFFF" stroke-opacity=".6" stroke-width="1.4"/>` +
      `<ellipse cx="${planet.storm.x}" cy="${planet.storm.y}" rx="${f1(planet.storm.r * 1.4)}" ry="${f1(planet.storm.r * 0.9)}" fill="none" stroke="${t(planet.storm.c)}" stroke-opacity=".4" stroke-width="2"/></g>`
    : "";
  const sphere =
    `<circle cx="80" cy="80" r="${R}" fill="url(#${uid}b)"/>` +
    `<g clip-path="url(#${uid}c)">${bands}${storm}<circle cx="80" cy="80" r="${R}" fill="url(#${uid}s)"/><circle cx="80" cy="80" r="${R}" fill="url(#${uid}r)"/>` +
    `<circle data-part="light" cx="62" cy="58" r="30" fill="url(#${uid}l)"/></g>` +
    `<circle cx="80" cy="80" r="${R}" fill="none" stroke="${glow}" stroke-opacity=".55" stroke-width="1.4"/>`;

  const ring = planet.ring ? t(planet.ring) : undefined;
  const ringBack = ring ? `<g transform="rotate(-20 80 80)"><path d="M2 80A78 20 0 0 1 158 80" fill="none" stroke="${ring}" stroke-width="7" stroke-opacity=".7"/><path d="M12 80A68 16 0 0 1 148 80" fill="none" stroke="${ring}" stroke-width="2" stroke-opacity=".5"/></g>` : "";
  const ringFront = ring ? `<g transform="rotate(-20 80 80)"><path d="M2 80A78 20 0 0 0 158 80" fill="none" stroke="${ring}" stroke-width="7" stroke-opacity=".95"/><path d="M12 80A68 16 0 0 0 148 80" fill="none" stroke="${ring}" stroke-width="2" stroke-opacity=".7"/></g>` : "";
  const moon = planet.moon ? `<g data-part="moon"><circle cx="80" cy="12" r="6.5" fill="${t(planet.moon)}"/><circle cx="78" cy="10" r="2.4" fill="#FFFFFF" fill-opacity=".5"/></g>` : "";
  const stars = STARS.map(([x, y], i) => `<circle data-part="star" data-i="${i}" cx="${x}" cy="${y}" r="${i % 2 ? 1.3 : 1.7}" fill="#FFFFFF" opacity=".7"/>`).join("");

  const art =
    `<circle cx="80" cy="80" r="74" fill="url(#${uid}h)"/>${stars}` +
    `<g data-part="body">${ringBack}${sphere}${ringFront}</g>${moon}`;
  const tileFill = luma(t(planet.colour)) < 70 ? "#1B1A2A" : mix(t(planet.colour), "#000000", 0.84);
  const tileShape = {
    none: "",
    circle: `<circle cx="80" cy="80" r="76" fill="${tileFill}"/>`,
    squircle: `<rect x="6" y="6" width="148" height="148" rx="42" fill="${tileFill}"/>`,
    square: `<rect x="4" y="4" width="152" height="152" rx="30" fill="${tileFill}"/>`,
  }[tile];
  const placed = tile === "none" ? art : `<g transform="translate(80 80) scale(.78) translate(-80 -80)">${art}</g>`;

  const data = `data-${P}`;
  const dataAttributes: Record<string, string> = {
    [data]: "planets",
    [`${data}-planet`]: planet.id,
    [`${data}-motion`]: motion,
    [`${data}-phase`]: String(hashSeed(`${planet.seed}::${planet.id}::phase`) % 6),
  };
  const titleText = typeof options.title === "string" ? options.title.trim() || undefined : options.title === true ? options.name?.trim() || planet.name : undefined;
  return { planet, viewBox: "0 0 160 160", motion, dataAttributes, innerMarkup: `<defs>${defs}</defs>${tileShape}${placed}`, titleText };
}

/** The rules for Planets: cloud bands that flow, storms that turn, moons that orbit, and a spin-up on hover. */
export function buildPlanetsStylesheet({ motions = ["auto", "hover", "always"] }: { motions?: readonly AvatarMotion[] } = {}): string {
  const Rt = `[data-${P}="planets"]`;
  const part = (n: string) => `[data-part="${n}"]`;
  const motion = (m: string) => `[data-${P}-motion="${m}"]`;
  const css =
    `${Rt}{overflow:visible;-webkit-tap-highlight-color:transparent}` +
    `${Rt} [data-part]{transform-box:fill-box;transform-origin:center}` +
    `${Rt} ${part("body")}{transform-box:view-box;transform-origin:80px 80px;translate:calc(var(--${P}-nx,0)*3px) calc(var(--${P}-ny,0)*3px)}` +
    `${Rt} ${part("moon")}{transform-box:view-box;transform-origin:80px 80px}` +
    // The light on the planet follows the pointer: the tracker writes -1 to 1.
    `${Rt} ${part("light")}{translate:calc(var(--${P}-nx,0)*22px) calc(var(--${P}-ny,0)*18px)}` +
    `${Rt}[data-${P}-interactive]{cursor:pointer}` +
    [0, 1, 2, 3, 4, 5].map((i) => `${Rt}[data-${P}-phase="${i}"]{--${P}-pl:-${(i * 2.3).toFixed(1)}s}`).join("");

  const looping = (s: string) => {
    const delay = `animation-delay:var(--${P}-pl,0s)`;
    return (
      `${s} ${part("body")}{animation:${P}-pl-bob 6s ease-in-out infinite;${delay}}` +
      `${s} ${part("clouds")}{animation:${P}-pl-flow 18s linear infinite;${delay}}` +
      Array.from({ length: 6 }, (_, i) => `${s} ${part("clouds")}[data-i="${i}"]{animation-duration:${(14 + (i % 3) * 6).toFixed(0)}s;${i % 2 ? "animation-direction:reverse" : ""}}`).join("") +
      `${s} ${part("storm")}{animation:${P}-pl-turn 9s linear infinite}` +
      `${s} ${part("moon")}{animation:${P}-pl-orbit 14s linear infinite;${delay}}` +
      `${s} ${part("star")}{animation:${P}-pl-star 3.4s ease-in-out infinite}` +
      Array.from({ length: 5 }, (_, i) => `${s} ${part("star")}[data-i="${i}"]{animation-delay:-${(i * 0.8).toFixed(1)}s}`).join("")
    );
  };
  const reacting = (s: string) =>
    `${s}:is(:hover,:focus-visible) ${part("clouds")}{animation-duration:3.5s}` +
    `${s}:is(:hover,:focus-visible) ${part("storm")}{animation-duration:2s}` +
    `${s}:is(:hover,:focus-visible) ${part("moon")}{animation-duration:3s}` +
    `${s}[data-${P}-pop][data-${P}-pop] ${part("body")}{animation:${P}-pl-pop .6s ease-out}`;

  const scoped: string[] = [];
  if (motions.includes("auto") || motions.includes("hover")) {
    const loops = [motions.includes("auto") && motion("auto"), motions.includes("hover") && `${motion("hover")}:is(:hover,:focus-visible)`].filter(Boolean).join(",");
    const reacts = [motions.includes("auto") && motion("auto"), motions.includes("hover") && motion("hover")].filter(Boolean).join(",");
    scoped.push(`@media (prefers-reduced-motion:no-preference){${looping(`${Rt}:is(${loops})`)}${reacting(`${Rt}:is(${reacts})`)}}`);
  }
  if (motions.includes("always")) scoped.push(looping(`${Rt}${motion("always")}`) + reacting(`${Rt}${motion("always")}`));
  if (!scoped.length) return css;
  return (
    css + scoped.join("") +
    `@keyframes ${P}-pl-bob{0%,100%{transform:translateY(0)}50%{transform:translateY(-3px)}}` +
    `@keyframes ${P}-pl-flow{to{transform:translateX(-80px)}}` +
    `@keyframes ${P}-pl-turn{to{transform:rotate(360deg)}}` +
    `@keyframes ${P}-pl-orbit{to{transform:rotate(360deg)}}` +
    `@keyframes ${P}-pl-star{0%,100%{opacity:.2}50%{opacity:.95}}` +
    `@keyframes ${P}-pl-pop{0%{transform:scale(1)}30%{transform:scale(1.14)}65%{transform:scale(.97)}100%{transform:scale(1)}}`
  );
}
export const planetsCssForMotion = (motion: AvatarMotion): string => buildPlanetsStylesheet({ motions: motion === "off" ? [] : [motion] });

/** A planet as an SVG string. */
export function renderPlanetsSvg({ size = 40, embedStyles = true, nonce, ...options }: RenderPlanetsOptions = {}): string {
  const built = buildPlanetsSvg(options);
  const sized = escapeXml(String(size));
  const label = built.titleText ? escapeXml(built.titleText) : "";
  const a11y = label ? ` role="img" aria-label="${label}"` : ' aria-hidden="true"';
  const data = Object.entries(built.dataAttributes).map(([k, v]) => ` ${k}="${v}"`).join("");
  const style = embedStyles ? `<style${nonce ? ` nonce="${escapeXml(nonce)}"` : ""}>${planetsCssForMotion(built.motion)}</style>` : "";
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${built.viewBox}" width="${sized}" height="${sized}" fill="none"${a11y}${data}>${label ? `<title>${label}</title>` : ""}${style}${built.innerMarkup}</svg>`;
}
