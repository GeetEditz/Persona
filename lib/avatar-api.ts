import { PALETTES, type AvatarMotion, type AvatarShape, type AvatarState, type PaletteName } from "@persona/avatars/core";

const oneOf = <T extends string>(value: string | null, options: readonly T[]): T | undefined => {
  const n = value?.trim().toLowerCase();
  return options.find((option) => option === n);
};

export const parseShape = (v: string | null) => oneOf<AvatarShape>(v, ["auto", "circle", "squircle", "square"]);
export const parseMotion = (v: string | null) => oneOf<AvatarMotion>(v, ["auto", "always", "off"]);
export const parseState = (v: string | null) => oneOf<AvatarState>(v, ["idle", "talking", "thinking", "listening", "happy"]);

export function parseSize(value: string | null, fallback = 64): number {
  const n = value ? Number(value) : NaN;
  return Number.isFinite(n) ? Math.max(16, Math.min(512, Math.round(n))) : fallback;
}

export function parseColors(colors: string | null, palette: string | null): readonly string[] | PaletteName | undefined {
  const key = (palette ?? colors)?.trim().toLowerCase();
  if (key && Object.prototype.hasOwnProperty.call(PALETTES, key)) return key as PaletteName;
  const list = colors?.split(",").map((c) => c.trim()).filter(Boolean).slice(0, 12);
  return list?.length ? list : undefined;
}
