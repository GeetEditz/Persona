/**
 * Blips: soft agent mascots. They use the portraits' rig (data-part, data-mouth, the --pa-* variables), so the
 * blinks, glances, talking frames, thinking pose and pointer following all come from the shared stylesheet.
 * The rules here only add what a blob does differently.
 */
import { BRAND } from "../brand.js";
import { BLIPS } from "../generated/blips.js";
import { escapeXml } from "./color.js";
import { mouthLevel } from "./compose.js";
import { hashSeed, rendezvous } from "./hash.js";
import { cssForMotion } from "./serialize.js";
import { PHASES } from "./timeline.js";
import type { AvatarMotion, AvatarState } from "./types.js";

const P = BRAND.prefix;

export type BlipId = (typeof BLIPS)[number]["id"];
export type BlipAgent = (typeof BLIPS)[number]["agent"];
export type BlipState = AvatarState | "working" | "error";

export const BLIP_STATES: readonly BlipState[] = ["idle", "thinking", "talking", "listening", "happy", "working", "error"];
export { BLIPS };

export interface BlipOptions {
  /** Seed: the same name always gives the same Blip, with its own slight shade. */
  name?: string;
  /** Pin one: "blips/seeker" or "seeker". */
  avatar?: `blips/${BlipId}` | BlipId | (string & {});
  /** Pick by job. */
  agent?: BlipAgent;
  motion?: AvatarMotion;
  state?: BlipState;
  /** Lip-sync level 0-1; wins over the state. */
  amplitude?: number;
  /** Accessible name; `true` uses the name or the Blip's. */
  title?: boolean | string;
  /** Flat fill and a light rim instead of the soft filter. On by default when styles are not embedded. */
  flat?: boolean;
  idPrefix?: string;
}

export interface RenderBlipOptions extends BlipOptions {
  size?: number | string;
  /** Set false for strict CSP and load styles/blips.css instead. */
  embedStyles?: boolean;
  nonce?: string;
}

const MOTIONS: readonly AvatarMotion[] = ["auto", "hover", "always", "off"];

/** Turns a colour round the wheel by a few degrees. */
function shift(hex: string, degrees: number): string {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255) as [number, number, number];
  const max = Math.max(r, g, b), min = Math.min(r, g, b), l = (max + min) / 2, d = max - min;
  const s = d === 0 ? 0 : d / (1 - Math.abs(2 * l - 1));
  const h = d === 0 ? 0 : max === r ? ((g - b) / d) % 6 : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
  const hue = (h * 60 + degrees + 360) % 360;
  const channel = (n: number) => {
    const k = (n + hue / 30) % 12;
    const value = l - s * Math.min(l, 1 - l) * Math.max(-1, Math.min(k - 3, 9 - k, 1));
    return Math.round(value * 255).toString(16).padStart(2, "0");
  };
  return `#${channel(0)}${channel(8)}${channel(4)}`.toUpperCase();
}

export function resolveBlip({ name, avatar, agent }: BlipOptions = {}) {
  const wanted = avatar?.trim().toLowerCase().replace("blips/", "");
  const pinned = BLIPS.find((blip) => blip.id === wanted) ?? BLIPS.find((blip) => blip.agent === agent);
  const seed = name?.trim() || BRAND.name;
  const blip = pinned ?? BLIPS.find((b) => b.id === rendezvous(seed, "blip", Object.fromEntries(BLIPS.map((b) => [b.id, 1]))))!;
  // Pinned Blips are exactly as drawn; ones made from a name vary a little.
  const hash = hashSeed(`${seed}::blip`);
  const hue = pinned ? 0 : (hash % 13) - 6;
  const spread = pinned ? 0 : ((hash >>> 8) % 5) - 2;
  return { ...blip, seed, colour: hue ? shift(blip.colour, hue) : blip.colour, spread };
}

export function buildBlipSvg(options: BlipOptions = {}) {
  const blip = resolveBlip(options);
  // These arrive from URLs and HTML attributes, so never trust the declared types.
  const state = BLIP_STATES.includes(options.state!) ? options.state! : "idle";
  const motion = MOTIONS.includes(options.motion!) ? options.motion! : "auto";
  const level = mouthLevel(options.amplitude);
  const flat = options.flat === true;
  // A still has no stylesheet to lean on, so its pose is written into the markup.
  const still = motion === "off";
  const uid =
    options.idPrefix?.replace(/[^a-zA-Z0-9_-]/g, "") ||
    `${P}-${hashSeed([blip.id, blip.colour, blip.spread, flat, still ? `${state}${level}` : ""].join("|")).toString(36)}`;

  const { colour, rim, path } = blip;
  const [ex, ey] = blip.eyes;
  const gap = 12 + blip.spread / 2;
  const [left, right] = [ex - gap, ex + gap];
  const hidden = (shown: boolean) => (shown ? "" : ` opacity="0"`);
  const eye = (x: number) => `<rect x="${x - 5}" y="${ey - 8.5}" width="10" height="17" rx="5" fill="#141414"/>`;
  const arc = (x: number) => `<path d="M${x - 6} ${ey + 3}Q${x} ${ey - 9} ${x + 6} ${ey + 3}"/>`;
  const line = (x: number) => `<path d="M${x - 6} ${ey}h12"/>`;
  const frame = level ?? (state === "talking" ? 2 : 0);
  const mouth = [3, 5.5, 8]
    .map((ry, i) => `<ellipse data-mouth="talk${i + 1}" cx="${ex}" cy="${ey + 19}" rx="${5 + i}" ry="${ry}" fill="#141414"${hidden(still && frame === i + 1)}/>`)
    .join("");

  const defs = flat
    ? `<clipPath id="${uid}-cut"><path d="${path}" clip-rule="evenodd"/></clipPath>`
    : // Light gathers inside the edge, more of it up and to the left, and the outline is softened a touch.
      `<filter id="${uid}-puff" x="-10%" y="-10%" width="120%" height="120%" color-interpolation-filters="sRGB">` +
      `<feGaussianBlur in="SourceAlpha" stdDeviation="6.5"/><feOffset dx="2" dy="3" result="core"/>` +
      `<feComposite in="SourceAlpha" in2="core" operator="out" result="edge"/>` +
      `<feFlood flood-color="${rim}"/><feComposite in2="edge" operator="in"/>` +
      `<feComponentTransfer result="light"><feFuncA type="linear" slope="1.5"/></feComponentTransfer>` +
      `<feMerge><feMergeNode in="SourceGraphic"/><feMergeNode in="light"/></feMerge>` +
      `<feGaussianBlur stdDeviation="0.6"/></filter>`;
  const body = flat
    ? `<path d="${path}" fill="${colour}" fill-rule="evenodd"/><path d="${path}" fill="none" stroke="${rim}" stroke-width="4" clip-path="url(#${uid}-cut)"/>`
    : `<path d="${path}" fill="${colour}" fill-rule="evenodd" filter="url(#${uid}-puff)"/>`;

  const closed = still && state === "error";
  const happy = still && state === "happy";
  const innerMarkup =
    `<defs>${defs}</defs>` +
    `<g data-part="head"><g data-part="lift"><g data-part="pose"><g data-part="bust"><g data-part="work">${body}` +
    `<g data-part="eyes"${hidden(!closed && !happy)}><g data-part="gaze"><g data-part="iris">${eye(left)}${eye(right)}</g></g></g>` +
    `<g data-part="eyes-happy" fill="none" stroke="#141414" stroke-width="4.5" stroke-linecap="round"${hidden(happy)}>${arc(left)}${arc(right)}</g>` +
    `<g data-part="eyes-closed" fill="none" stroke="#141414" stroke-width="4.5" stroke-linecap="round"${hidden(closed)}>${line(left)}${line(right)}</g>` +
    `${mouth}</g></g></g></g></g>` +
    `<circle data-part="blip-dot" cx="80" cy="13" r="7" fill="${colour}"${hidden(still && state === "thinking")}/>`;

  const data = `data-${P}`;
  const dataAttributes: Record<string, string> = {
    [data]: "blip",
    [`${data}-blip`]: blip.id,
    [`${data}-motion`]: motion,
    [`${data}-state`]: state,
    [`${data}-phase`]: String(hashSeed(`${blip.seed}::${blip.id}::phase`) % PHASES.length),
    ...(level === undefined ? {} : { [`${data}-mouth`]: String(level) }),
  };
  const titleText = typeof options.title === "string" ? options.title.trim() || undefined : options.title === true ? options.name?.trim() || blip.name : undefined;

  return { blip, viewBox: "0 0 160 160", motion, state, dataAttributes, innerMarkup, titleText };
}

/** What each Blip does while working, to suit its job. */
const WORK: Record<BlipId, { timing: string; frames: string }> = {
  chatty: { timing: ".7s ease-in-out infinite", frames: "25%{transform:rotate(-6deg)}75%{transform:rotate(4deg)}" },
  seeker: { timing: "2s ease-in-out infinite", frames: "25%{transform:translateX(-6px) rotate(-9deg)}75%{transform:translateX(6px) rotate(9deg)}" },
  coder: { timing: ".8s ease-in-out infinite", frames: "25%{transform:skewX(-6deg) scale(1.05,.96)}75%{transform:skewX(6deg) scale(1.05,.96)}" },
  scribe: { timing: ".55s ease-in-out infinite", frames: "25%{transform:translateX(-4px) rotate(-7deg)}75%{transform:translateX(4px) rotate(3deg)}" },
  tally: { timing: "1.1s ease-in-out infinite", frames: "20%{transform:scale(.96,1.07)}40%{transform:scale(1.05,.94)}60%{transform:scale(.97,1.11)}80%{transform:scale(1.04,.95)}" },
  warden: { timing: "1.6s ease-in-out infinite", frames: "50%{filter:brightness(1.22);transform:scale(1.03)}" },
  tempo: { timing: "1s ease-in-out infinite", frames: "25%{transform:rotate(11deg)}75%{transform:rotate(-11deg)}" },
  spark: { timing: "1.4s ease-in-out infinite", frames: "25%{transform:rotate(-8deg) scale(1.04);filter:brightness(1.18)}75%{transform:rotate(8deg) scale(.98)}" },
};

/** The rules for Blips, to load after the avatar stylesheet. */
export function buildBlipStylesheet({ motions = ["auto", "hover", "always"] }: { motions?: readonly AvatarMotion[] } = {}): string {
  const B = `[data-${P}][data-${P}="blip"]`;
  const part = (name: string) => `[data-part="${name}"]`;
  const attr = (name: string, value?: string) => (value === undefined ? `[data-${P}-${name}]` : `[data-${P}-${name}="${value}"]`);
  const at = (s: string, state: BlipState) => `${s}${attr("state", state)}`;
  const foot = "80px 142px";
  const hovered = `${B}${attr("interactive")}:hover:is(${attr("state", "idle")},${attr("state", "listening")})`;

  const css =
    `${B}{overflow:visible;-webkit-tap-highlight-color:transparent}` +
    // A click focuses an SVG and Chrome boxes it in; keep the ring for the keyboard only.
    `${B}:focus:not(:focus-visible){outline:none}` +
    `${B} ${part("head")}{transform-origin:${foot};translate:calc(var(--${P}-hx,0px) * 2.4) var(--${P}-hy,0px)}` +
    `${B} ${part("bust")},${B} ${part("work")}{transform-origin:${foot}}` +
    `${B} ${part("iris")}{transform:translate(calc(var(--${P}-ix,0px) * 3.2),calc(var(--${P}-iy,0px) * 3.2))}` +
    `${B} ${part("blip-dot")}{opacity:0;transform-box:fill-box;transform-origin:center}` +
    `${B} ${part("eyes-happy")},${B} ${part("eyes-closed")}{opacity:0}` +
    `${at(B, "thinking")} ${part("blip-dot")}{opacity:1}` +
    `${at(B, "thinking")} ${part("iris")}{transform:none}` +
    `${at(B, "thinking")} ${part("gaze")}{transform:translate(5px,-5px)}` +
    `${at(B, "listening")} ${part("bust")}{transform:scale(1.035)}` +
    `${at(B, "happy")} ${part("eyes")},${at(B, "error")} ${part("eyes")}{opacity:0}` +
    `${at(B, "happy")} ${part("eyes-happy")},${at(B, "error")} ${part("eyes-closed")}{opacity:1}` +
    [1, 2, 3].map((l) => `${B}${attr("mouth", String(l))} ${part("bust")}{transform:scale(${1 + l * 0.012},${1 - l * 0.016})}`).join("") +
    `${hovered} ${part("eyes")}{opacity:0}${hovered} ${part("eyes-happy")}{opacity:1}`;

  const looping = (s: string) =>
    `${s} ${part("bust")}{animation:${P}-blip-breathe 3.2s ease-in-out infinite;animation-delay:calc(var(--${P}-phase,0s) * -1)}` +
    `${s}${attr("mouth")} ${part("bust")}{animation:none}` +
    `${at(s, "talking")}:not(${attr("mouth")}) ${part("bust")}{animation:${P}-blip-talk .36s ease-in-out infinite}` +
    `${at(s, "happy")} ${part("bust")}{animation:${P}-blip-hop .75s ease-in-out}` +
    `${at(s, "thinking")} ${part("work")}{animation:${P}-blip-sway 2.6s ease-in-out infinite}` +
    `${at(s, "thinking")} ${part("blip-dot")}{animation:${P}-blip-pulse .9s ease-in-out infinite}` +
    `${at(s, "listening")} ${part("eyes")}{animation-duration:19s}` +
    // A shake and shut eyes, then the eyes come back.
    `${at(s, "error")} ${part("bust")}{animation:${P}-blip-shake .5s ease-in-out 2}` +
    `${at(s, "error")} ${part("eyes")}{animation:${P}-blip-reopen 1.6s step-end forwards}` +
    `${at(s, "error")} ${part("eyes-closed")}{animation:${P}-blip-shut 1.6s step-end forwards}` +
    Object.entries(WORK)
      .map(([id, { timing }]) => `${at(s, "working")}${attr("blip", id)} ${part("work")}{animation:${P}-work-${id} ${timing}}`)
      .join("");

  const reacting = (s: string) =>
    `${s}${attr("pop")} ${part("head")}{animation:none}` +
    `${s}${attr("pop")} ${part("lift")}{transform-origin:${foot};animation:${P}-blip-hop .62s ease-in-out}`;

  const scoped: string[] = [];
  if (motions.includes("auto") || motions.includes("hover")) {
    const loops = [motions.includes("auto") && attr("motion", "auto"), motions.includes("hover") && `${attr("motion", "hover")}:is(:hover,:focus-visible)`].filter(Boolean).join(",");
    const reacts = [motions.includes("auto") && attr("motion", "auto"), motions.includes("hover") && attr("motion", "hover")].filter(Boolean).join(",");
    scoped.push(`@media (prefers-reduced-motion:no-preference){${looping(`${B}:is(${loops})`)}${reacting(`${B}:is(${reacts})`)}}`);
  }
  if (motions.includes("always")) scoped.push(looping(`${B}${attr("motion", "always")}`) + reacting(`${B}${attr("motion", "always")}`));
  if (!scoped.length) return css;

  return (
    css +
    scoped.join("") +
    `@keyframes ${P}-blip-breathe{50%{transform:scale(1.022,.974)}}` +
    `@keyframes ${P}-blip-talk{50%{transform:scale(1.03,.955)}}` +
    `@keyframes ${P}-blip-hop{15%{transform:translateY(2px) scale(1.08,.9)}45%{transform:translateY(-22px) scale(.95,1.07)}72%{transform:translateY(0) scale(1.1,.88)}86%{transform:scale(.98,1.03)}}` +
    `@keyframes ${P}-blip-sway{25%{transform:rotate(-4deg)}75%{transform:rotate(4deg)}}` +
    `@keyframes ${P}-blip-pulse{50%{transform:scale(1.35)}}` +
    `@keyframes ${P}-blip-shake{25%{transform:translateX(-7px)}75%{transform:translateX(7px)}}` +
    `@keyframes ${P}-blip-reopen{0%{opacity:0}100%{opacity:1}}` +
    `@keyframes ${P}-blip-shut{0%{opacity:1}100%{opacity:0}}` +
    Object.entries(WORK).map(([id, { frames }]) => `@keyframes ${P}-work-${id}{${frames}}`).join("")
  );
}

export const blipCssForMotion = (motion: AvatarMotion): string => cssForMotion(motion) + buildBlipStylesheet({ motions: motion === "off" ? [] : [motion] });

/** A Blip as an SVG string. */
export function renderBlipSvg({ size = 40, embedStyles = true, nonce, ...options }: RenderBlipOptions = {}): string {
  const built = buildBlipSvg({ ...options, flat: options.flat ?? !embedStyles });
  const sized = escapeXml(String(size));
  const label = built.titleText ? escapeXml(built.titleText) : "";
  const a11y = label ? ` role="img" aria-label="${label}"` : ' aria-hidden="true"';
  const data = Object.entries(built.dataAttributes).map(([k, v]) => ` ${k}="${v}"`).join("");
  const style = embedStyles ? `<style${nonce ? ` nonce="${escapeXml(nonce)}"` : ""}>${blipCssForMotion(built.motion)}</style>` : "";
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${built.viewBox}" width="${sized}" height="${sized}" fill="none"${a11y}${data}>${label ? `<title>${label}</title>` : ""}${style}${built.innerMarkup}</svg>`;
}
