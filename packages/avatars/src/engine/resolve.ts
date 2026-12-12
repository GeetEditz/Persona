import { BRAND } from "../brand.js";
import { resolvePalette, type PaletteName } from "../palettes.js";
import { darkenHex, sanitizeCssColor } from "./color.js";
import { hashSeed, rendezvous } from "./hash.js";
import {
  COLOR_SLOTS,
  PART_SLOTS,
  type AvatarPack,
  type AvatarPackData,
  type AvatarParts,
  type AvatarRecipe,
  type AvatarShape,
  type AvatarVariant,
  type Weights,
} from "./types.js";

export interface ResolveOptions {
  name?: string;
  variant?: AvatarVariant;
  /** Pin a preset by id ("executive/aarav") or slug ("aarav"). */
  avatar?: string;
  /** Override individual slots of whatever the name or preset resolved to. */
  parts?: AvatarParts;
  colors?: readonly string[] | PaletteName;
  background?: string;
  shape?: AvatarShape;
  square?: boolean;
}

export interface ResolvedAvatar {
  readonly id: string;
  readonly slug: string;
  readonly pack: AvatarPack;
  /** Preset name, or the seed for a composed avatar. */
  readonly name: string;
  readonly seed: string;
  readonly family?: string;
  readonly shape: AvatarShape;
  readonly recipe: AvatarRecipe;
  /** token -> colour, every value safe for markup */
  readonly tokens: Readonly<Record<string, string>>;
  /** Backdrop colour. */
  readonly color: string;
}

const SHAPES: readonly AvatarShape[] = ["auto", "circle", "squircle", "square"];

export function resolveShape(shape?: AvatarShape, square?: boolean): AvatarShape {
  if (shape && SHAPES.includes(shape)) return shape;
  return square === true ? "square" : square === false ? "circle" : "auto";
}

const has = (table: object, key: string) => Object.prototype.hasOwnProperty.call(table, key);

const optionIds = (table: Readonly<Record<string, unknown>>, weights?: Weights): Record<string, number> =>
  Object.fromEntries(Object.keys(table).map((id) => [id, weights?.[id] ?? 1]));

const allowed = (candidates: Weights, tones: Readonly<Record<string, readonly string[]>> | undefined, skin: string) =>
  Object.fromEntries(Object.entries(candidates).filter(([id]) => !tones?.[id] || tones[id].includes(skin)));

function composeRecipe(pack: AvatarPackData, seed: string): { recipe: AvatarRecipe; family: string } {
  // A family keeps the parts coherent; every slot then hashes on its own.
  const family = rendezvous(seed, "family", optionIds(pack.families, pack.rules.weights.family));
  const pools = pack.families[family];
  const skin = rendezvous(seed, "skin", optionIds(pack.colors.skin));
  const recipe = { skin } as AvatarRecipe;

  for (const slot of PART_SLOTS) {
    const pool = pools[slot] ?? optionIds(pack.parts[slot]);
    recipe[slot] = rendezvous(seed, slot, allowed(pool, pack.rules.partTones[slot], skin));
  }
  for (const slot of COLOR_SLOTS) {
    if (slot === "skin") continue;
    let pool: Weights = optionIds(pack.colors[slot], pack.rules.weights[slot]);
    if (slot === "hairColor") pool = allowed(pool, pack.rules.hairColorTones, skin);
    recipe[slot] = rendezvous(seed, slot, pool);
  }
  return { recipe, family };
}

export function resolveFromPool(pack: AvatarPackData, options: ResolveOptions = {}): ResolvedAvatar {
  const seed = options.name?.trim() || BRAND.name;
  const wanted = options.avatar?.trim().toLowerCase().replace(`${pack.id}/`, "");
  const preset = wanted ? pack.presets.find((p) => p.id === wanted) : undefined;
  const composed = preset ? undefined : composeRecipe(pack, seed);
  const recipe: AvatarRecipe = { ...(preset ? preset.recipe : composed!.recipe) };

  for (const [slot, value] of Object.entries(options.parts ?? {})) {
    const isColor = (COLOR_SLOTS as readonly string[]).includes(slot);
    if (!value || !(isColor || (PART_SLOTS as readonly string[]).includes(slot))) continue;
    const table = isColor ? pack.colors[slot] : pack.parts[slot];
    if (has(table, value) || (!isColor && value === "none")) recipe[slot as keyof AvatarRecipe] = value;
  }

  const tokens: Record<string, string> = {};
  for (const slot of COLOR_SLOTS) Object.assign(tokens, pack.colors[slot][recipe[slot]]);

  const palette = resolvePalette(options.colors);
  if (palette) {
    const index = hashSeed(`${seed}::color`) % palette.length;
    tokens.bg = sanitizeCssColor(palette[index]) ?? tokens.bg;
    const next = sanitizeCssColor(palette[(index + 1) % palette.length]);
    const tie = next && darkenHex(next, 0.55);
    if (tie) {
      tokens.tie = tie;
      tokens.tieShade = darkenHex(tie, 0.22)!;
    }
  }
  tokens.bg = sanitizeCssColor(options.background) ?? tokens.bg;

  return {
    id: preset ? `${pack.id}/${preset.id}` : `${pack.id}/composed`,
    slug: preset?.id ?? "composed",
    pack: pack.id,
    name: preset?.name ?? seed,
    seed,
    family: composed?.family,
    shape: resolveShape(options.shape, options.square),
    recipe,
    tokens,
    color: tokens.bg,
  };
}
