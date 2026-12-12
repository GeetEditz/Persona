/** The one place the product name lives. `scripts/rename.mjs` will handle package.json names. */
export const BRAND = {
  name: "Persona",
  /** Used for data attributes (data-pa-*), keyframe names and clip ids. */
  prefix: "pa",
  elementTag: "persona-avatar",
  packageName: "@persona/avatars",
} as const;
