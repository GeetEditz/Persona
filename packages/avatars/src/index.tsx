"use client";

import { EXECUTIVE_PACK } from "./generated/executive.js";
import { createAvatarComponent, type AvatarProps } from "./react/avatar-renderer.js";

export const Avatar = createAvatarComponent(EXECUTIVE_PACK, "Avatar");
export default Avatar;

// Named, not `export *`: Next.js rejects `export *` across a client boundary.
export {
  BLINK_GAPS, BRAND, COLOR_SLOTS, EXECUTIVE_PACK, PALETTES, PART_SLOTS, avatarPose, blinkAt, buildAvatarStylesheet, buildAvatarSvg, escapeXml,
  hashSeed, mouthLevel, rendezvous, renderAvatarDataUri, renderAvatarFrame, renderAvatarSvg, renderSvgFromPool, resolveAvatar, resolveFromPool,
  resolvePalette, resolveShape, sanitizeCssColor, serializeBuiltSvg, toSvgDataUri,
} from "./core.js";
export type {
  AvatarBaseOptions, AvatarFrameOptions, AvatarMotion, AvatarPack, AvatarPackData, AvatarParts, AvatarPreset, AvatarRecipe, AvatarShape,
  AvatarState, AvatarStylesheetOptions, AvatarVariant, BoringVariant, BuiltAvatarSvg, ColorSlot, ExecutiveAvatarId, FrameControls,
  PaletteName, PartSlot, RenderAvatarSvgOptions, ResolveOptions, ResolvedAvatar, Weights,
} from "./core.js";
/** Lets hand-built markup (not rendered by <Avatar>) follow the pointer. */
export { trackPointer } from "./engine/tracker.js";
export { PersonaProvider, type AvatarConfig } from "./react/config.js";
export type { AvatarProps };
