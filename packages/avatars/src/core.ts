import { resolveFromPool, type ResolveOptions, type ResolvedAvatar } from "./engine/resolve.js";
import { renderSvgFromPool, toSvgDataUri, type RenderAvatarSvgOptions } from "./engine/serialize.js";
import { EXECUTIVE_PACK } from "./generated/executive.js";

export { BRAND } from "./brand.js";
export { escapeXml, sanitizeCssColor } from "./engine/color.js";
export { mouthLevel } from "./engine/compose.js";
export { buildAvatarStylesheet, type AvatarStylesheetOptions } from "./engine/css.js";
export { hashSeed, rendezvous } from "./engine/hash.js";
export { resolveFromPool, resolveShape, type ResolveOptions, type ResolvedAvatar } from "./engine/resolve.js";
export {
  buildAvatarSvg, renderSvgFromPool, serializeBuiltSvg, toSvgDataUri,
  type AvatarBaseOptions, type BuiltAvatarSvg, type RenderAvatarSvgOptions,
} from "./engine/serialize.js";
export { BLINK_GAPS } from "./engine/timeline.js";
export * from "./engine/types.js";
export type { ExecutiveAvatarId } from "./generated/ids.js";
export { PALETTES, resolvePalette, type PaletteName } from "./palettes.js";
export { EXECUTIVE_PACK };

export const resolveAvatar = (options: ResolveOptions = {}): ResolvedAvatar => resolveFromPool(EXECUTIVE_PACK, options);
export const renderAvatarSvg = (options: RenderAvatarSvgOptions = {}): string => renderSvgFromPool(EXECUTIVE_PACK, options);
export const renderAvatarDataUri = (options: RenderAvatarSvgOptions = {}): string => toSvgDataUri(renderAvatarSvg(options));
