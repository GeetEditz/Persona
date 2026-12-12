import { BRAND } from "../brand.js";
import { MARK_MARKUP } from "../generated/mark.js";
import { escapeXml } from "./color.js";
import { mouthLevel } from "./compose.js";
import { buildMarkStylesheet } from "./css.js";
import { cssForMotion } from "./serialize.js";
import type { AvatarMotion } from "./types.js";

export type MarkState = "idle" | "happy" | "thinking" | "talking" | "loading" | "confused";
export type MarkTheme = "light" | "dark";

export const MARK_STATES: readonly MarkState[] = ["idle", "happy", "thinking", "talking", "loading", "confused"];
export const MARK_COLORS: Readonly<Record<MarkTheme, Readonly<Record<"bg" | "mark" | "ink", string>>>> = {
  dark: { bg: "#000000", mark: "#8162F8", ink: "#0B0910" },
  light: { bg: "#FFFFFF", mark: "#6F4FF0", ink: "#0B0910" },
};

export interface MarkOptions {
  size?: number | string;
  motion?: AvatarMotion;
  state?: MarkState;
  theme?: MarkTheme;
  /** Lip-sync level 0-1; wins over the state. */
  amplitude?: number;
  /** Paint a rounded square behind the mark. Transparent without it. */
  background?: boolean;
  /** Accessible name. Without it the mark is decorative. */
  title?: string;
}

const MOTIONS: readonly AvatarMotion[] = ["auto", "hover", "always", "off"];
const cache = new Map<AvatarMotion, string>();

export function markCssForMotion(motion: AvatarMotion): string {
  let css = cache.get(motion);
  if (css === undefined) cache.set(motion, (css = buildMarkStylesheet({ motions: motion === "off" ? [] : [motion] })));
  return css;
}

export function buildMarkSvg(options: MarkOptions = {}) {
  const state = MARK_STATES.includes(options.state!) ? options.state! : "idle";
  const motion = MOTIONS.includes(options.motion!) ? options.motion! : "auto";
  const colors = MARK_COLORS[options.theme === "light" ? "light" : "dark"];
  const level = mouthLevel(options.amplitude);
  const frame = level !== undefined ? ["neutral", "talk1", "talk2", "talk3"][level]
    : state === "happy" ? "smile" : state === "talking" ? "talk2" : "neutral";

  // Only one mouth is visible without CSS; the stylesheet takes over from these attributes.
  let markup = MARK_MARKUP.replace(/<g ([^>]*)data-mouth="(\w+)"/g, (all, before: string, name: string) =>
    name === frame ? all : `<g ${before}data-mouth="${name}" opacity="0"`);
  const smile = MARK_MARKUP.match(/data-mouth="smile">([\s\S]*?)<\/g>/)?.[1] ?? "";
  // Same two layers as the portraits, so the hover crossfade is the same rule.
  markup = markup.replace(/<g data-part="mouth">([\s\S]*?<\/g>)<\/g>/, (_, frames: string) =>
    `<g data-part="mouth-rest">${frames}</g><g data-part="mouth-hover" opacity="0">${smile}</g>`);
  if (options.background) markup = `<rect width="64" height="64" rx="14" fill="__t:bg__"/>${markup}`;

  const data = `data-${BRAND.prefix}`;
  const dataAttributes: Record<string, string> = {
    [data]: "mark",
    [`${data}-motion`]: motion,
    [`${data}-state`]: state,
    [`${data}-phase`]: "0",
    ...(level === undefined ? {} : { [`${data}-mouth`]: String(level) }),
  };

  return {
    viewBox: "0 0 64 64",
    motion,
    state,
    dataAttributes,
    innerMarkup: markup.replace(/__t:(\w+)__/g, (_, name: keyof typeof colors) => colors[name]),
    css: () => cssForMotion(motion) + markCssForMotion(motion),
  };
}

export function renderMarkSvg(options: MarkOptions & { embedStyles?: boolean; nonce?: string } = {}): string {
  const built = buildMarkSvg(options);
  const size = escapeXml(String(options.size ?? 40));
  const label = options.title ? escapeXml(options.title) : "";
  const a11y = label ? ` role="img" aria-label="${label}"` : ' aria-hidden="true"';
  const data = Object.entries(built.dataAttributes).map(([k, v]) => ` ${k}="${v}"`).join("");
  const nonce = options.nonce ? ` nonce="${escapeXml(options.nonce)}"` : "";
  const style = options.embedStyles === false ? "" : `<style${nonce}>${built.css()}</style>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${built.viewBox}" width="${size}" height="${size}" fill="none"${a11y}${data}>${label ? `<title>${label}</title>` : ""}${style}${built.innerMarkup}</svg>`;
}
