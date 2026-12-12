import { BRAND } from "../brand.js";
import { escapeXml } from "./color.js";
import { composeAvatar, mouthLevel } from "./compose.js";
import { buildAvatarStylesheet } from "./css.js";
import { hashSeed } from "./hash.js";
import { resolveFromPool, type ResolveOptions, type ResolvedAvatar } from "./resolve.js";
import { PHASES } from "./timeline.js";
import type { AvatarMotion, AvatarPackData, AvatarState } from "./types.js";

export const VIEW_BOX = "0 0 160 160";

export interface AvatarBaseOptions extends ResolveOptions {
  size?: number | string;
  motion?: AvatarMotion;
  state?: AvatarState;
  amplitude?: number;
  title?: boolean | string;
  idPrefix?: string;
  nonce?: string;
}

export interface RenderAvatarSvgOptions extends AvatarBaseOptions {
  /** Set false for strict CSP and load styles.css instead. */
  embedStyles?: boolean;
}

export interface BuiltAvatarSvg {
  readonly resolved: ResolvedAvatar;
  readonly viewBox: string;
  readonly dataAttributes: Record<string, string>;
  readonly css: string;
  readonly innerMarkup: string;
  readonly titleText?: string;
}

const STATES: readonly AvatarState[] = ["idle", "talking", "thinking", "listening", "happy"];
const MOTIONS: readonly AvatarMotion[] = ["auto", "hover", "always", "off"];
const cssCache = new Map<AvatarMotion, string>();

export function cssForMotion(motion: AvatarMotion): string {
  let css = cssCache.get(motion);
  if (css === undefined) {
    css = buildAvatarStylesheet({ motions: motion === "off" ? [] : [motion] });
    cssCache.set(motion, css);
  }
  return css;
}

export function buildAvatarSvg(pack: AvatarPackData, options: AvatarBaseOptions = {}, embedStyles = true): BuiltAvatarSvg {
  const resolved = resolveFromPool(pack, options);
  // These arrive from URLs and HTML attributes, so never trust the declared types.
  const state = STATES.includes(options.state!) ? options.state! : "idle";
  const motion = MOTIONS.includes(options.motion!) ? options.motion! : "auto";
  const level = mouthLevel(options.amplitude);
  const signature = [
    ...Object.values(resolved.recipe), ...Object.values(resolved.tokens), resolved.shape,
    motion === "off" ? `${state}${level}` : "",
  ].join("|");
  const uid = options.idPrefix?.replace(/[^a-zA-Z0-9_-]/g, "") || `${BRAND.prefix}-${hashSeed(signature).toString(36)}`;

  const data = `data-${BRAND.prefix}`;
  const dataAttributes: Record<string, string> = {
    [data]: resolved.pack,
    [`${data}-motion`]: motion,
    [`${data}-state`]: state,
    [`${data}-shape`]: resolved.shape,
    [`${data}-phase`]: String(hashSeed(`${resolved.seed}::${resolved.slug}::phase`) % PHASES.length),
    ...(level === undefined ? {} : { [`${data}-mouth`]: String(level) }),
  };

  const titleText = typeof options.title === "string"
    ? options.title.trim() || undefined
    : options.title === true ? options.name?.trim() || resolved.name : undefined;

  return {
    resolved,
    viewBox: VIEW_BOX,
    dataAttributes,
    css: embedStyles ? cssForMotion(motion) : "",
    innerMarkup: composeAvatar(pack, resolved, { uid, bake: motion === "off" ? { state, level } : undefined }),
    titleText,
  };
}

export function serializeBuiltSvg(built: BuiltAvatarSvg, size: number | string = 40, nonce?: string): string {
  const sizeAttr = escapeXml(String(size));
  const label = built.titleText ? escapeXml(built.titleText) : "";
  const a11y = label ? ` role="img" aria-label="${label}"` : ' aria-hidden="true"';
  const data = Object.entries(built.dataAttributes).map(([k, v]) => ` ${k}="${escapeXml(v)}"`).join("");
  const title = label ? `<title>${label}</title>` : "";
  const style = built.css ? `<style${nonce ? ` nonce="${escapeXml(nonce)}"` : ""}>${built.css}</style>` : "";
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${built.viewBox}" width="${sizeAttr}" height="${sizeAttr}" fill="none"${a11y}${data}>${title}${style}${built.innerMarkup}</svg>`;
}

export const renderSvgFromPool = (pack: AvatarPackData, options: RenderAvatarSvgOptions = {}): string =>
  serializeBuiltSvg(buildAvatarSvg(pack, options, options.embedStyles ?? true), options.size, options.nonce);

export const toSvgDataUri = (svg: string): string => `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
