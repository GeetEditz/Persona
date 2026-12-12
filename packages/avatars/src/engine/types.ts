export type AvatarPack = "executive";
export type BoringVariant = "marble" | "beam" | "pixel" | "sunset" | "ring" | "bauhaus";
/** `all` means Executive only. boring-avatars variant names are accepted and treated as `all`. */
export type AvatarVariant = AvatarPack | "all" | BoringVariant;
export type AvatarMotion = "auto" | "hover" | "always" | "off";
export type AvatarShape = "auto" | "circle" | "squircle" | "square";
export type AvatarState = "idle" | "talking" | "thinking" | "listening" | "happy";

export const PART_SLOTS = ["face", "eyes", "brows", "nose", "mouth", "mark", "hair", "beard", "glasses", "earrings", "outfit", "tie"] as const;
export const COLOR_SLOTS = ["skin", "hairColor", "iris", "outfitColor", "shirtColor", "tieColor", "metal", "frameColor", "background"] as const;

export type PartSlot = (typeof PART_SLOTS)[number];
export type ColorSlot = (typeof COLOR_SLOTS)[number];
export type AvatarRecipe = Record<PartSlot | ColorSlot, string>;
export type AvatarParts = Partial<AvatarRecipe>;

export type Weights = Readonly<Record<string, number>>;

export interface AvatarPreset {
  readonly id: string;
  readonly name: string;
  readonly recipe: AvatarRecipe;
}

export interface AvatarPackData {
  readonly id: AvatarPack;
  /** slot -> part id -> layer name -> markup with __t:token__ and __uid__ placeholders */
  readonly parts: Readonly<Record<string, Readonly<Record<string, Readonly<Record<string, string>>>>>>;
  /** colour slot -> option id -> token -> hex */
  readonly colors: Readonly<Record<string, Readonly<Record<string, Readonly<Record<string, string>>>>>>;
  readonly families: Readonly<Record<string, Readonly<Record<string, Weights>>>>;
  readonly rules: {
    readonly partTones: Readonly<Record<string, Readonly<Record<string, readonly string[]>>>>;
    readonly hairColorTones: Readonly<Record<string, readonly string[]>>;
    readonly weights: Readonly<Record<string, Weights>>;
  };
  readonly presets: readonly AvatarPreset[];
}
