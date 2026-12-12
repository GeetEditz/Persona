import { renderFrameFromPool, type AvatarFrameOptions } from "./engine/frame.js";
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
export {
  avatarPose, blinkAt, frameAvatar, frameMark, isControlled, poseAvatar, renderFrameFromPool,
  type AvatarFrameOptions, type AvatarPose, type FrameControls, type MarkFrameOptions,
} from "./engine/frame.js";
export * from "./engine/types.js";
export type { ExecutiveAvatarId } from "./generated/ids.js";
export { PALETTES, resolvePalette, type PaletteName } from "./palettes.js";
export { EXECUTIVE_PACK };

export const resolveAvatar = (options: ResolveOptions = {}): ResolvedAvatar => resolveFromPool(EXECUTIVE_PACK, options);
export const renderAvatarSvg = (options: RenderAvatarSvgOptions = {}): string => renderSvgFromPool(EXECUTIVE_PACK, options);
/** One posed still for video and GIF. The same name, time and controls always give the same SVG. */
export const renderAvatarFrame = (options: AvatarFrameOptions = {}): string => renderFrameFromPool(EXECUTIVE_PACK, options);
export const renderAvatarDataUri = (options: RenderAvatarSvgOptions = {}): string => toSvgDataUri(renderAvatarSvg(options));
