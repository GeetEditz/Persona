"use client";

import { EXECUTIVE_PACK } from "./generated/executive.js";
import { createAvatarComponent, type AvatarProps } from "./react/avatar-renderer.js";

export const Avatar = createAvatarComponent(EXECUTIVE_PACK, "Avatar");
export default Avatar;

export * from "./core.js";
export { PersonaProvider, type AvatarConfig } from "./react/config.js";
export type { AvatarProps };
