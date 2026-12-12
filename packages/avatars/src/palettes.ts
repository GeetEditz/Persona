/** Palettes colour the backdrop (and darken into the tie). They never touch skin or hair. */
export const PALETTES = {
  corporate: ["#D9E2EB", "#C9D6E8", "#DCE6E4", "#E3E7ED", "#CFDCE6"],
  slate: ["#D5D9DF", "#C6CCD5", "#E1E3E7", "#CDD5DB", "#DADDE0"],
  warm: ["#EADFCD", "#EDD9D5", "#F0E2C8", "#E6D3C3", "#F2E6DA"],
  editorial: ["#E8E2D6", "#D8D2E0", "#D5E0D4", "#EAD8CC", "#D3DCE2"],
  mono: ["#E6E6E6", "#D9D9D9", "#CCCCCC", "#EFEFEF", "#D2D2D2"],
  ocean: ["#CFE1E8", "#C5D8EA", "#D3E8E2", "#BFD6DE", "#DCE9F0"],
  earth: ["#DDD3C0", "#D5E0D4", "#E3D0BD", "#CFCBB4", "#E8DECB"],
} as const satisfies Record<string, readonly string[]>;

export type PaletteName = keyof typeof PALETTES;

export function resolvePalette(colors: readonly string[] | PaletteName | undefined): readonly string[] | undefined {
  if (!colors) return undefined;
  if (typeof colors === "string") return Object.prototype.hasOwnProperty.call(PALETTES, colors) ? PALETTES[colors] : undefined;
  return colors.length ? colors : undefined;
}
