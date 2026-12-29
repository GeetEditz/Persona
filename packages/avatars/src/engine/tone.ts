/** Colour helpers shared by the stone and flower engines. */
export const rgb = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
export const hx = (c: number[]) => `#${c.map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, "0")).join("")}`.toUpperCase();
export const mix = (a: string, b: string, t: number) => {
  const x = rgb(a);
  const y = rgb(b);
  return hx(x.map((v, i) => v + (y[i] - v) * t));
};
/** A colour lit or shadowed: t runs from -1 (dark) to 1 (bright). */
export const shade = (base: string, t: number) => (t >= 0 ? mix(base, "#FFFFFF", Math.min(1, t) * 0.62) : mix(base, "#000000", Math.min(1, -t) * 0.58));
export const luma = (h: string) => { const c = rgb(h); return 0.3 * c[0] + 0.59 * c[1] + 0.11 * c[2]; };
/** The colour something wears in a palette: natural is as drawn. */
export function tone(hex: string, palette: string): string {
  if (palette === "soft") return mix(hex, "#FFFFFF", 0.5);
  if (palette === "deep") return mix(hex, "#000000", 0.34);
  if (palette === "mono") { const y = luma(hex); return hx([y, y, y].map((v) => 70 + v * 0.62)); }
  return hex;
}
