"use client";

import { resolveFromPool, type ResolveOptions } from "./engine/resolve.js";
import { renderSvgFromPool, toSvgDataUri, type RenderAvatarSvgOptions } from "./engine/serialize.js";
import { EXECUTIVE_PACK } from "./generated/executive.js";
import type { ExecutiveAvatarId } from "./generated/ids.js";
import { createAvatarComponent, type AvatarProps } from "./react/avatar-renderer.js";

export type ExecutiveAvatarProps = Omit<AvatarProps, "variant"> & { avatar?: ExecutiveAvatarId | (string & {}) };
export const ExecutiveAvatar = createAvatarComponent<ExecutiveAvatarProps>(EXECUTIVE_PACK, "ExecutiveAvatar");
export const resolveExecutiveAvatar = (options: ResolveOptions = {}) => resolveFromPool(EXECUTIVE_PACK, options);
export const renderExecutiveSvg = (options: RenderAvatarSvgOptions = {}) => renderSvgFromPool(EXECUTIVE_PACK, options);
export const renderExecutiveDataUri = (options: RenderAvatarSvgOptions = {}) => toSvgDataUri(renderExecutiveSvg(options));
