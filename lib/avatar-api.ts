import { COLOR_SLOTS, PALETTES, PART_SLOTS, type AvatarMotion, type AvatarParts, type AvatarShape, type AvatarState, type PaletteName } from "persona-avatars/core";

const oneOf = <T extends string>(value: string | null, options: readonly T[]): T | undefined => {
  const n = value?.trim().toLowerCase();
  return options.find((option) => option === n);
};

export const parseShape = (v: string | null) => oneOf<AvatarShape>(v, ["auto", "circle", "squircle", "square"]);
export const parseMotion = (v: string | null) => oneOf<AvatarMotion>(v, ["auto", "always", "off"]);
export const parseState = (v: string | null) => oneOf<AvatarState>(v, ["idle", "talking", "thinking", "listening", "happy"]);

/** `hair:bun,skin:t4` -> { hair: "bun", skin: "t4" }. Only known slots are kept; the engine drops unknown options. */
export function parseParts(value: string | null): AvatarParts | undefined {
  if (!value) return undefined;
  const slots: readonly string[] = [...PART_SLOTS, ...COLOR_SLOTS];
  const parts: Record<string, string> = {};
  for (const pair of value.split(",").slice(0, 24)) {
    const [slot, id] = pair.split(":").map((x) => x.trim().toLowerCase());
    if (slot && id && id.length <= 24 && /^[a-z0-9-]+$/.test(id) && slots.includes(slot)) parts[slot] = id;
  }
  return Object.keys(parts).length ? (parts as AvatarParts) : undefined;
}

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
