/**
 * Blooms: twenty flowers, seen from above. Each one is a few rings of petals, and each petal is one curve with its
 * own gradient, so the ring turns from a dark throat to a bright tip. The centre is seeds or stamens. Petals sway
 * in turn, the heart pulses, pollen drifts up, and in an interactive bloom the flower leans toward the pointer.
 * Plain SVG and CSS, so it needs no script and no client component to draw.
 */
import { BRAND } from "../brand.js";
import { escapeXml } from "./color.js";
import { hashSeed, rendezvous } from "./hash.js";
import { luma, mix, shade, tone } from "./tone.js";
import type { AvatarMotion } from "./types.js";

const P = BRAND.prefix;
const MOTIONS: readonly AvatarMotion[] = ["auto", "hover", "always", "off"];

export const BLOOM_PALETTES = ["natural", "soft", "deep", "mono"] as const;
export type BloomPalette = (typeof BLOOM_PALETTES)[number];
export const BLOOM_TILES = ["none", "circle", "squircle", "square"] as const;
export type BloomTile = (typeof BLOOM_TILES)[number];
/** The colour a flower wears in a palette: natural is as grown. */
export const bloomTint = (hex: string, palette: BloomPalette): string => tone(hex, palette);

type Shape = "round" | "pointed" | "notched" | "crystal";
interface Layer { n: number; len: number; wid: number; shape?: Shape; rot?: number; c: string; core?: string; stops?: string[]; alpha?: number; dots?: string; ghost?: string }
type Heart = { kind: "plain" | "seeds" | "stamens" | "face"; r: number; c: string };
/** What makes a flower a character: leaves, an orbiting ring, a crown, a disc behind the face, and its sparkles. */
interface Buddy { leaf?: boolean; ring?: string; crown?: boolean; disc?: string; sparks?: string[] }
type Art = "nebula" | "cryo" | "volta" | "quasar";
interface BloomDef { id: string; name: string; set: "wild" | "garden" | "buddies" | "elements"; colour: string; layers: Layer[]; heart: Heart; note: string; buddy?: Buddy; art?: Art; bubbles?: boolean }

const f1 = (n: number) => String(Math.round(n * 10) / 10);

/** One petal as a path that starts at the origin and points up. */
function petal(shape: Shape, L: number, W: number): string {
  if (shape === "crystal") return `M0 0L${f1(-W)} ${f1(-L * 0.42)}L0 ${f1(-L)}L${f1(W)} ${f1(-L * 0.42)}Z`;
  if (shape === "pointed") return `M0 0C${f1(-W)} ${f1(-L * 0.25)} ${f1(-W * 0.45)} ${f1(-L * 0.8)} 0 ${f1(-L)}C${f1(W * 0.45)} ${f1(-L * 0.8)} ${f1(W)} ${f1(-L * 0.25)} 0 0Z`;
  if (shape === "notched") return `M0 0C${f1(-W)} ${f1(-L * 0.2)} ${f1(-W)} ${f1(-L * 0.95)} ${f1(-W * 0.2)} ${f1(-L)}Q0 ${f1(-L * 0.87)} ${f1(W * 0.2)} ${f1(-L)}C${f1(W)} ${f1(-L * 0.95)} ${f1(W)} ${f1(-L * 0.2)} 0 0Z`;
  return `M0 0C${f1(-W)} ${f1(-L * 0.2)} ${f1(-W * 0.95)} ${f1(-L * 0.92)} 0 ${f1(-L)}C${f1(W * 0.95)} ${f1(-L * 0.92)} ${f1(W)} ${f1(-L * 0.2)} 0 0Z`;
}

export const BLOOMS: readonly BloomDef[] = [
  { id: "daisy", name: "Daisy", set: "wild", colour: "#F4F4FA", layers: [{ n: 16, len: 56, wid: 8, c: "#F4F4FA", core: "#C9C9DC" }], heart: { kind: "seeds", r: 13, c: "#FFC928" }, note: "A ring of white petals round a yellow eye." },
  { id: "cosmos", name: "Cosmos", set: "wild", colour: "#FF6FB1", layers: [{ n: 8, len: 54, wid: 21, shape: "notched", c: "#FF6FB1", core: "#B2246E" }], heart: { kind: "seeds", r: 9, c: "#FFC21A" }, note: "Eight pink petals with notched tips." },
  { id: "sakura", name: "Sakura", set: "wild", colour: "#FFB7CE", layers: [{ n: 5, len: 56, wid: 31, shape: "notched", c: "#FFD0DF", core: "#F0709E" }], heart: { kind: "stamens", r: 5, c: "#D6336C" }, note: "Cherry blossom: five pale petals, each with a notch." },
  { id: "forgetmenot", name: "Forget-me-not", set: "wild", colour: "#62A8FF", layers: [{ n: 5, len: 44, wid: 27, c: "#6CB0FF", core: "#2E66D0" }], heart: { kind: "seeds", r: 9, c: "#FFE066" }, note: "Five small blue petals and a yellow centre." },
  { id: "anemone", name: "Anemone", set: "wild", colour: "#E9E4FF", layers: [{ n: 7, len: 50, wid: 29, c: "#F2EFFF", core: "#A99BEA" }], heart: { kind: "stamens", r: 15, c: "#1F1B3A" }, note: "White petals round a dark, bristling centre." },
  { id: "cornflower", name: "Cornflower", set: "wild", colour: "#3B6EF0", layers: [{ n: 12, len: 50, wid: 13, shape: "notched", c: "#3B6EF0", core: "#1B3A9E" }, { n: 8, len: 32, wid: 11, shape: "notched", rot: 15, c: "#6C93FF" }], heart: { kind: "seeds", r: 7, c: "#2A2A6A" }, note: "A frill of blue petals round a small dark eye." },
  { id: "gerbera", name: "Gerbera", set: "wild", colour: "#FF5C8A", layers: [{ n: 24, len: 58, wid: 8, c: "#FF5C8A", core: "#C42A58" }, { n: 24, len: 48, wid: 8, rot: 7.5, c: "#FF8FB0" }], heart: { kind: "seeds", r: 13, c: "#4A2A18" }, note: "Two rings of long, thin pink petals." },
  { id: "poppy", name: "Poppy", set: "wild", colour: "#FF4A1C", layers: [{ n: 4, len: 54, wid: 42, c: "#FF4A1C", core: "#1E0A0E" }, { n: 4, len: 48, wid: 36, rot: 45, c: "#FF7040", core: "#3A0F12" }], heart: { kind: "seeds", r: 10, c: "#3A2A38" }, note: "Four wide red petals with a black blotch at the base." },
  { id: "hibiscus", name: "Hibiscus", set: "wild", colour: "#FF3B30", layers: [{ n: 5, len: 57, wid: 35, c: "#FF3B30", core: "#6A0A1C" }], heart: { kind: "stamens", r: 6, c: "#FFD54A" }, note: "Five broad petals, red, dark in the throat." },
  { id: "plumeria", name: "Plumeria", set: "wild", colour: "#FFF1B8", layers: [{ n: 5, len: 58, wid: 31, rot: 12, c: "#FFF4C8", core: "#FFA800" }], heart: { kind: "plain", r: 4, c: "#FFB300" }, note: "Cream petals that turn to gold at the centre." },
  { id: "rose", name: "Rose", set: "garden", colour: "#D61F4C", layers: [{ n: 5, len: 57, wid: 31, c: "#D61F4C", core: "#7A0C2A" }, { n: 5, len: 45, wid: 28, rot: 36, c: "#E5385F", core: "#9A1236" }, { n: 5, len: 34, wid: 22, rot: 18, c: "#F0587A", core: "#B31845" }, { n: 4, len: 22, wid: 16, rot: 40, c: "#FF7C95", core: "#C8204F" }], heart: { kind: "plain", r: 4, c: "#B31238" }, note: "Layers of red petals folding into a bud." },
  { id: "sunflower", name: "Sunflower", set: "garden", colour: "#F5A300", layers: [{ n: 18, len: 59, wid: 11, shape: "pointed", c: "#F5A300", core: "#B86A00" }, { n: 18, len: 50, wid: 10, shape: "pointed", rot: 10, c: "#FFC41A", core: "#E08A00" }], heart: { kind: "seeds", r: 23, c: "#5A3416" }, note: "Gold petals round a big head of seeds." },
  { id: "dahlia", name: "Dahlia", set: "garden", colour: "#C2185B", layers: [{ n: 14, len: 57, wid: 12, shape: "pointed", c: "#C2185B", core: "#6A0A34" }, { n: 14, len: 47, wid: 12, shape: "pointed", rot: 13, c: "#E0306F", core: "#8A1048" }, { n: 12, len: 37, wid: 11, shape: "pointed", rot: 6, c: "#F55A8C", core: "#A41C58" }, { n: 10, len: 26, wid: 9, shape: "pointed", rot: 18, c: "#FF86AA", core: "#C23468" }], heart: { kind: "plain", r: 4, c: "#8F1048" }, note: "Rings of pointed petals, getting paler toward the middle." },
  { id: "lotus", name: "Lotus", set: "garden", colour: "#FF9EC7", layers: [{ n: 8, len: 58, wid: 17, shape: "pointed", c: "#FF9EC7", core: "#D8508C" }, { n: 8, len: 46, wid: 16, shape: "pointed", rot: 22.5, c: "#FFB9D8", core: "#E86AA2" }, { n: 8, len: 34, wid: 14, shape: "pointed", c: "#FFD3E6", core: "#F08AB8" }], heart: { kind: "seeds", r: 9, c: "#FFD84D" }, note: "Three rings of pink petals round a golden seed pod." },
  { id: "marigold", name: "Marigold", set: "garden", colour: "#FF9F1C", layers: [{ n: 20, len: 56, wid: 13, c: "#FF9F1C", core: "#C25E00" }, { n: 18, len: 46, wid: 13, rot: 9, c: "#FFB52E", core: "#D87400" }, { n: 14, len: 35, wid: 12, c: "#FFCB4A", core: "#E88A10" }, { n: 10, len: 24, wid: 10, rot: 12, c: "#FFE08A", core: "#F0A020" }], heart: { kind: "plain", r: 3, c: "#E08A00" }, note: "A ruffled ball of orange and gold." },
  { id: "peony", name: "Peony", set: "garden", colour: "#FFADC4", layers: [{ n: 7, len: 57, wid: 31, c: "#FFC9D8", core: "#E87898" }, { n: 7, len: 46, wid: 28, rot: 25, c: "#FFB3C8", core: "#E0668A" }, { n: 6, len: 36, wid: 23, rot: 12, c: "#FF9CB8", core: "#D4527C" }, { n: 5, len: 26, wid: 17, rot: 40, c: "#FF829F", core: "#C83E6C" }], heart: { kind: "plain", r: 5, c: "#FFD36B" }, note: "Full, soft layers in blush pink." },
  { id: "zinnia", name: "Zinnia", set: "garden", colour: "#E83F25", layers: [{ n: 12, len: 54, wid: 17, c: "#E83F25", core: "#8A1808" }, { n: 12, len: 44, wid: 16, rot: 15, c: "#F25C3A", core: "#A82410" }, { n: 10, len: 34, wid: 14, c: "#FF8052", core: "#C23818" }, { n: 8, len: 22, wid: 11, rot: 18, c: "#FFA070", core: "#D85428" }], heart: { kind: "plain", r: 5, c: "#FFD54A" }, note: "Tidy rings of red that fade to coral." },
  { id: "tulip", name: "Tulip", set: "garden", colour: "#FF3D7F", layers: [{ n: 6, len: 50, wid: 28, c: "#FF3D7F", core: "#A01048" }, { n: 6, len: 40, wid: 24, rot: 30, c: "#FF6B9A", core: "#C02060" }], heart: { kind: "plain", r: 6, c: "#FFE08A" }, note: "Six pink petals, seen as it opens." },
  { id: "iris", name: "Iris", set: "garden", colour: "#6A4CE0", layers: [{ n: 3, len: 57, wid: 28, c: "#6A4CE0", core: "#2B1A8C" }, { n: 3, len: 47, wid: 22, rot: 60, c: "#8C73F0", core: "#4C34B8" }], heart: { kind: "plain", r: 5, c: "#FFC93C" }, note: "Three falls and three standards, in violet." },
  { id: "lily", name: "Lily", set: "garden", colour: "#FF8A3D", layers: [{ n: 3, len: 58, wid: 19, shape: "pointed", c: "#FFA24D", core: "#C23B00" }, { n: 3, len: 54, wid: 17, shape: "pointed", rot: 60, c: "#FF8A3D", core: "#B03000" }], heart: { kind: "stamens", r: 4, c: "#8B2E00" }, note: "Six orange petals and long, dusty stamens." },
  { id: "hibi", name: "Hibi", set: "buddies", colour: "#FF8A3D", layers: [{ n: 5, len: 57, wid: 35, c: "#FF8A3D", stops: ["#FF4D6D", "#FF8A3D", "#FFC85A"] }], heart: { kind: "face", r: 7, c: "#2A1236" }, buddy: { ring: "#FFC53D", sparks: ["#FFB347"] }, note: "A sunset hibiscus with a golden ring." },
  { id: "plum", name: "Plum", set: "buddies", colour: "#FFE680", layers: [{ n: 5, len: 57, wid: 31, rot: 12, c: "#FFF6CC", stops: ["#FFE680", "#FFF6CC", "#FFFFFF"] }], heart: { kind: "face", r: 7, c: "#2A1236" }, buddy: { leaf: true, sparks: ["#9FF0D8", "#FFFFFF"] }, note: "A cream plumeria, with leaves and bubbles." },
  { id: "rosie", name: "Rosie", set: "buddies", colour: "#FF2D95", layers: [{ n: 7, len: 57, wid: 31, c: "#E0289A", stops: ["#FF2D95", "#E0289A", "#FF5FB0"] }, { n: 7, len: 44, wid: 28, rot: 25, c: "#FF4DA8", stops: ["#E0289A", "#FF4DA8", "#FF7FC4"] }], heart: { kind: "face", r: 7, c: "#2A1236" }, buddy: { ring: "#FF7BD0", sparks: ["#FF8AD8"] }, note: "A deep pink bloom with a swirl of light." },
  { id: "regal", name: "Regal", set: "buddies", colour: "#FFF1B8", layers: [{ n: 10, len: 56, wid: 19, c: "#FFF6DC", stops: ["#FFE9A8", "#FFF6DC", "#FFFFFF"] }], heart: { kind: "face", r: 7, c: "#2A1236" }, buddy: { ring: "#FFC53D", crown: true, sparks: ["#FFD24A"] }, note: "A white daisy that wears a crown." },
  { id: "lilo", name: "Lilo", set: "buddies", colour: "#FF6FB8", layers: [{ n: 6, len: 59, wid: 16, shape: "pointed", c: "#FF6FB8", stops: ["#FF3D9A", "#FF6FB8", "#FFB3DA"] }], heart: { kind: "face", r: 7, c: "#2A1236" }, buddy: { ring: "#FF8AD0", sparks: ["#FFB3DA"] }, note: "A pink lily, always in motion." },
  { id: "tango", name: "Tango", set: "buddies", colour: "#FF7A2E", layers: [{ n: 5, len: 57, wid: 34, c: "#FF7A2E", stops: ["#FF3B3B", "#FF7A2E", "#FFC24A"] }], heart: { kind: "face", r: 7, c: "#2A1236" }, buddy: { leaf: true, sparks: ["#7ADFFF"] }, note: "An orange five-petal flower with water drops." },
  { id: "viola", name: "Viola", set: "buddies", colour: "#7A3CF0", layers: [{ n: 5, len: 55, wid: 32, c: "#7A3CF0", stops: ["#4B1FD0", "#7A3CF0", "#A66BFF"] }], heart: { kind: "face", r: 7, c: "#2A1236" }, buddy: { ring: "#9AA8FF", sparks: ["#B08CFF"] }, note: "A deep purple bloom that sparkles." },
  { id: "butter", name: "Butter", set: "buddies", colour: "#FFD84D", layers: [{ n: 5, len: 58, wid: 30, rot: 12, c: "#FFF0A0", stops: ["#FFD84D", "#FFF0A0", "#FFFFFF"] }], heart: { kind: "face", r: 7, c: "#2A1236" }, buddy: { leaf: true, sparks: ["#FFD84D"] }, note: "A buttery yellow plumeria." },
  { id: "lotti", name: "Lotti", set: "buddies", colour: "#FFA6CE", layers: [{ n: 8, len: 59, wid: 17, shape: "pointed", c: "#FFA6CE", stops: ["#FF7FB5", "#FFA6CE", "#FFD6E8"] }, { n: 8, len: 45, wid: 15, shape: "pointed", rot: 22.5, c: "#FFB6D8", stops: ["#FF92C0", "#FFB6D8", "#FFE0EE"] }], heart: { kind: "face", r: 7, c: "#2A1236" }, buddy: { leaf: true, ring: "#FF9BD0", sparks: ["#FFB3DA"] }, note: "A pink lotus on a lily pad." },
  { id: "bluey", name: "Bluey", set: "buddies", colour: "#4FA3FF", layers: [{ n: 6, len: 55, wid: 30, c: "#4FA3FF", stops: ["#2F6BFF", "#4FA3FF", "#9AD6FF"] }], heart: { kind: "face", r: 7, c: "#2A1236" }, buddy: { ring: "#7FD6FF", sparks: ["#BDEBFF", "#FFFFFF"] }, note: "A cool blue bloom, circled by bubbles." },
  { id: "blossom", name: "Blossom", set: "buddies", colour: "#FFD0E0", layers: [{ n: 5, len: 57, wid: 31, shape: "notched", c: "#FFD0E0", stops: ["#FFB0CC", "#FFD0E0", "#FFF0F6"] }], heart: { kind: "face", r: 7, c: "#2A1236" }, buddy: { ring: "#FF9BC4", sparks: ["#FFB3CF"] }, note: "A cherry blossom drifting petals." },
  { id: "ember", name: "Ember", set: "buddies", colour: "#FF6A2E", layers: [{ n: 16, len: 54, wid: 11, shape: "pointed", c: "#FF6A2E", stops: ["#E8301A", "#FF6A2E", "#FF9A4A"] }, { n: 14, len: 40, wid: 11, shape: "pointed", rot: 11, c: "#FF8038", stops: ["#FF4A22", "#FF8038", "#FFB066"] }], heart: { kind: "face", r: 7, c: "#2A1236" }, buddy: { sparks: ["#FFB347"] }, note: "A red-orange chrysanthemum." },
  { id: "orchi", name: "Orchi", set: "buddies", colour: "#E040FB", layers: [{ n: 1, len: 56, wid: 42, rot: -48, c: "#E040FB", stops: ["#B21FE0", "#E040FB", "#FF9BFF"] }, { n: 1, len: 56, wid: 42, rot: 48, c: "#E040FB", stops: ["#B21FE0", "#E040FB", "#FF9BFF"] }, { n: 1, len: 46, wid: 24, rot: 0, c: "#EA5BFF", stops: ["#C82EF0", "#EA5BFF", "#FFB3FF"] }, { n: 1, len: 36, wid: 24, rot: 180, c: "#CF3BF0", stops: ["#9A18C8", "#CF3BF0", "#FF86F6"] }], heart: { kind: "face", r: 7, c: "#2A1236" }, buddy: { ring: "#C77DFF", sparks: ["#E2B3FF"] }, note: "A magenta orchid." },
  { id: "sunny", name: "Sunny", set: "buddies", colour: "#FFC21A", layers: [{ n: 14, len: 57, wid: 14, shape: "pointed", c: "#FFC21A", stops: ["#F59E00", "#FFC21A", "#FFE066"] }, { n: 14, len: 46, wid: 13, shape: "pointed", rot: 13, c: "#FFD23A", stops: ["#FFB000", "#FFD23A", "#FFEE8A"] }], heart: { kind: "face", r: 7, c: "#2A1236" }, buddy: { leaf: true, disc: "#7A4A1C", sparks: ["#FFD24A"] }, note: "A sunflower with a sleepy brown face." },
  { id: "aurora", name: "Aurora", set: "buddies", colour: "#C85BFF", layers: [{ n: 6, len: 57, wid: 33, c: "#C85BFF", stops: ["#3AA0FF", "#C85BFF", "#FF8A5B"] }, { n: 6, len: 43, wid: 28, rot: 30, c: "#E070FF", stops: ["#58C7FF", "#E070FF", "#FFB05B"] }], heart: { kind: "face", r: 7, c: "#2A1236" }, buddy: { ring: "#9AE6FF", sparks: ["#BDEBFF", "#FFD0F0"] }, note: "A flower in blue, violet and orange." },
  { id: "nebula", name: "Nebula", set: "elements", colour: "#7B4DFF", layers: [], heart: { kind: "plain", r: 8, c: "#FFE6FF" }, note: "A spiral of purple gas and stars.", art: "nebula" },
  { id: "cryo", name: "Cryo", set: "elements", colour: "#7FD6FF", layers: [], heart: { kind: "plain", r: 8, c: "#BFEFFF" }, note: "A snowflake that glows ice blue.", art: "cryo" },
  { id: "volta", name: "Volta", set: "elements", colour: "#6B5BFF", layers: [], heart: { kind: "plain", r: 7, c: "#FFFFFF" }, note: "A star of lightning.", art: "volta" },
  { id: "mirage", name: "Mirage", set: "elements", colour: "#E8A8F0", layers: [{ n: 8, len: 57, wid: 26, c: "#9BE8FF", stops: ["#FF9BE6", "#9BE8FF", "#FFF3A0", "#D6A8FF"] }, { n: 8, len: 43, wid: 22, rot: 22.5, c: "#FFF3A0", stops: ["#D6A8FF", "#FFF3A0", "#9BE8FF", "#FF9BE6"] }, { n: 6, len: 28, wid: 16, c: "#FF9BE6", stops: ["#9BE8FF", "#FF9BE6", "#FFF3A0"] }], heart: { kind: "stamens", r: 7, c: "#FFF3A0" }, note: "An oil-slick flower in changing colours." },
  { id: "pyro", name: "Pyro", set: "elements", colour: "#FF6A00", layers: [{ n: 9, len: 58, wid: 15, shape: "pointed", c: "#FF5A00", stops: ["#B81800", "#FF5A00", "#FFC21A", "#FFF2A0"] }, { n: 9, len: 45, wid: 14, shape: "pointed", rot: 20, c: "#FF6A10", stops: ["#C82200", "#FF6A10", "#FFD040", "#FFF6B0"] }, { n: 7, len: 30, wid: 11, shape: "pointed", rot: 10, c: "#FF8A1A", stops: ["#E03000", "#FF8A1A", "#FFE070"] }], heart: { kind: "plain", r: 8, c: "#FFF1A8" }, note: "A lotus of flame." },
  { id: "ether", name: "Ether", set: "elements", colour: "#A99BFF", layers: [{ n: 6, len: 57, wid: 32, c: "#7FD6FF", stops: ["#8F7BFF", "#7FD6FF", "#E6FBFF"], alpha: 0.62 }, { n: 6, len: 43, wid: 26, rot: 30, c: "#A99BFF", stops: ["#7FD6FF", "#A99BFF", "#F0E8FF"], alpha: 0.55 }], heart: { kind: "stamens", r: 6, c: "#CFFFFF" }, note: "A glassy flower with floating bubbles.", bubbles: true },
  { id: "prism", name: "Prism", set: "elements", colour: "#9FD8FF", layers: [{ n: 8, len: 58, wid: 17, shape: "crystal", c: "#D6A8FF", stops: ["#7FE8FF", "#D6A8FF", "#FFF3A8", "#FF9BE0"] }, { n: 8, len: 40, wid: 14, shape: "crystal", rot: 22.5, c: "#FFF3A8", stops: ["#FF9BE0", "#FFF3A8", "#D6A8FF", "#7FE8FF"] }], heart: { kind: "plain", r: 6, c: "#FFFFFF" }, note: "A flower cut from crystal." },
  { id: "vesper", name: "Vesper", set: "elements", colour: "#7A2FD0", layers: [{ n: 3, len: 57, wid: 27, shape: "pointed", c: "#6A2FD0", stops: ["#2B0A5C", "#6A2FD0", "#C88BFF"], dots: "#FF9BE8" }, { n: 3, len: 52, wid: 23, shape: "pointed", rot: 60, c: "#7A3FE0", stops: ["#3A1078", "#7A3FE0", "#D69BFF"], dots: "#FF9BE8" }], heart: { kind: "stamens", r: 5, c: "#FF9BE8" }, note: "A night lily with glowing spots." },
  { id: "solar", name: "Solar", set: "elements", colour: "#FFB300", layers: [{ n: 16, len: 59, wid: 10, shape: "pointed", c: "#FFC400", stops: ["#FF7A00", "#FFC400", "#FFF3A0"] }, { n: 16, len: 46, wid: 9, shape: "pointed", rot: 11.25, c: "#FFD21A", stops: ["#FF9A00", "#FFD21A", "#FFF6B0"] }], heart: { kind: "plain", r: 15, c: "#FFE27A" }, note: "A flower that is a small sun." },
  { id: "quasar", name: "Quasar", set: "elements", colour: "#B05BFF", layers: [], heart: { kind: "plain", r: 6, c: "#05030F" }, note: "A galaxy with a black hole at the heart.", art: "quasar" },
  { id: "glitched", name: "Glitched", set: "elements", colour: "#6EF3FF", layers: [{ n: 12, len: 57, wid: 15, shape: "crystal", c: "#C58BFF", stops: ["#6EF3FF", "#C58BFF", "#FF7BD5"], ghost: "#FF4DDD" }, { n: 12, len: 40, wid: 12, shape: "crystal", rot: 15, c: "#C58BFF", stops: ["#FF7BD5", "#C58BFF", "#6EF3FF"] }], heart: { kind: "plain", r: 7, c: "#F0F0FF" }, note: "A flower that keeps losing signal." },
  { id: "abyss", name: "Abyss", set: "elements", colour: "#4B2BB8", layers: [{ n: 6, len: 57, wid: 17, shape: "pointed", c: "#4B2BB8", stops: ["#1A0B4A", "#4B2BB8", "#7B5BFF"], dots: "#5FFFE8" }, { n: 6, len: 38, wid: 13, shape: "pointed", rot: 30, c: "#5A38C8", stops: ["#240F5C", "#5A38C8", "#8E6FFF"], dots: "#5FFFE8" }], heart: { kind: "stamens", r: 5, c: "#5FFFE8" }, note: "A deep-sea flower that glows." },
];
export type BloomId = (typeof BLOOMS)[number]["id"];

export interface BloomsOptions {
  /** Seed: the same name always gives the same flower. */
  name?: string;
  /** Pin one: "blooms/rose" or "rose". */
  avatar?: `blooms/${string}` | (string & {});
  motion?: AvatarMotion;
  /** Set the flower on a tile. The default is none: just the flower and its glow. */
  tile?: BloomTile;
  /** Wear a different set of colours. */
  palette?: BloomPalette;
  /** Accessible name; `true` uses the name or the flower's. */
  title?: boolean | string;
}
export interface RenderBloomsOptions extends BloomsOptions {
  size?: number | string;
  /** Set false for strict CSP and load styles/blooms.css instead. */
  embedStyles?: boolean;
  nonce?: string;
}

export function resolveBloom({ name, avatar }: BloomsOptions = {}) {
  const wanted = avatar?.trim().toLowerCase().replace("blooms/", "");
  const pinned = BLOOMS.find((b) => b.id === wanted);
  const seed = name?.trim() || BRAND.name;
  const bloom = pinned ?? BLOOMS.find((b) => b.id === rendezvous(seed, "blooms", Object.fromEntries(BLOOMS.map((x) => [x.id, 1]))))!;
  return { ...bloom, seed };
}

const MOTES: [number, number][] = [[32, 40], [128, 34], [132, 120], [30, 124]];

function drawFace(c: string): string {
  const eye = (x: number) => `<g data-part="eye"><ellipse cx="${x}" cy="80" rx="4.7" ry="7" fill="${c}"/><circle cx="${x - 1.4}" cy="76.8" r="1.8" fill="#FFFFFF"/></g>`;
  return eye(70) + eye(90);
}

/** A swirl arm that starts at the origin and curls up and to the right. */
const ARM = "M0 0C6 -22 30 -40 58 -30C37 -28 22 -14 16 4Z";
const spin = (n: number, off: number, inner: (i: number) => string) =>
  Array.from({ length: n }, (_, i) => `<g transform="translate(80 80) rotate(${f1(off + (i * 360) / n)})">${inner(i)}</g>`).join("");
/** Stars scattered in a repeatable way, so a galaxy is the same every time. */
function stars(n: number, spread: number, spark: string): string {
  let out = "";
  for (let i = 0; i < n; i++) {
    const a = i * 2.39996;
    const r = spread * Math.sqrt((i + 0.5) / n);
    out += `<circle data-part="star" data-i="${i % 8}" cx="${f1(80 + r * Math.cos(a))}" cy="${f1(80 + r * Math.sin(a))}" r="${f1(0.7 + (i % 3) * 0.5)}" fill="${spark}"/>`;
  }
  return out;
}

/** The flowers that are drawn by their own rules rather than as rings of petals. */
function drawArt(art: Art, uid: string, t: (hex: string) => string): { defs: string; body: string } {
  if (art === "nebula" || art === "quasar") {
    const quasar = art === "quasar";
    const [a, b, c] = quasar ? ["#FFD9FF", "#C45BFF", "#1B1470"] : ["#FFE6FF", "#FF7BD5", "#3A1C9C"];
    const defs = `<linearGradient id="${uid}a" x1="0" y1="1" x2="1" y2="0"><stop offset="0" stop-color="${t(a)}"/><stop offset=".45" stop-color="${t(b)}"/><stop offset="1" stop-color="${t(c)}"/></linearGradient>` +
      `<linearGradient id="${uid}b" x1="0" y1="1" x2="1" y2="0"><stop offset="0" stop-color="${t("#BFF0FF")}"/><stop offset="1" stop-color="${t("#5B3FE0")}" stop-opacity=".5"/></linearGradient>`;
    const n = quasar ? 3 : 6;
    const body =
      `<g data-part="layer" data-i="0">${spin(n, 0, () => `<path d="${ARM}" fill="url(#${uid}a)" stroke="#FFFFFF" stroke-opacity=".25" stroke-width=".8"/>`)}</g>` +
      `<g data-part="layer" data-i="1">${spin(n, 180 / n, () => `<path d="${ARM}" transform="scale(.74)" fill="url(#${uid}b)" opacity=".7"/>`)}</g>` +
      stars(quasar ? 12 : 22, 62, t("#FFFFFF")) +
      (quasar
        ? `<circle cx="80" cy="80" r="13" fill="${t("#FFB8F0")}" opacity=".5"/><circle cx="80" cy="80" r="8.5" fill="#05030F"/>` +
          `<g transform="rotate(-22 80 80)"><ellipse data-part="orbit" cx="80" cy="80" rx="46" ry="13" fill="none" stroke="${t("#FFB8F0")}" stroke-width="4.5" stroke-linecap="round" stroke-dasharray="200 90"/></g>`
        : "");
    return { defs, body };
  }
  if (art === "cryo") {
    const arm = (stroke: string, w: number, o: number) =>
      `<path d="M0 0L0 -58M0 -20L-13 -33M0 -20L13 -33M0 -36L-10 -47M0 -36L10 -47M0 -58L-5 -64L0 -71L5 -64Z" stroke="${stroke}" stroke-opacity="${o}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" fill="none"/>`;
    const body =
      `<g data-part="layer" data-i="0">${spin(6, 0, () => arm(t("#4FB8F0"), 7, 0.35) + arm(t("#E4F9FF"), 2.4, 1))}</g>` +
      `<g data-part="layer" data-i="1"><polygon points="${Array.from({ length: 6 }, (_, i) => `${f1(80 + 11 * Math.cos((i * Math.PI) / 3))},${f1(80 + 11 * Math.sin((i * Math.PI) / 3))}`).join(" ")}" fill="${t("#BFEFFF")}" stroke="#FFFFFF" stroke-width="1.4"/></g>`;
    return { defs: "", body };
  }
  // volta: jagged arms, flipped on alternate arms so no two forks match.
  const bolt = (stroke: string, w: number, o: number) =>
    `<path d="M0 0L5 -12L-3 -22L6 -34L-2 -46L4 -62M-3 -22L-15 -30L-12 -42M6 -34L17 -40L15 -52" stroke="${stroke}" stroke-opacity="${o}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" fill="none"/>`;
  const body =
    `<g data-part="flick" data-i="0">${spin(9, 0, (i) => `<g transform="scale(${i % 2 ? -1 : 1} 1)">${bolt(t("#4B5BFF"), 7, 0.35)}${bolt(t("#E0DAFF"), 2.2, 1)}</g>`)}</g>` +
    `<circle cx="80" cy="80" r="15" fill="${t("#7B6BFF")}" opacity=".5"/><g data-part="heart"><circle cx="80" cy="80" r="7" fill="#FFFFFF"/></g>`;
  return { defs: "", body };
}

function drawHeart(heart: Heart, c: string): string {
  if (heart.kind === "face") return drawFace(c);
  const base = `<circle cx="80" cy="80" r="${heart.r}" fill="${c}"/><circle cx="80" cy="80" r="${heart.r}" fill="none" stroke="${shade(c, -0.5)}" stroke-opacity=".5" stroke-width="1"/>`;
  if (heart.kind === "plain") return `${base}<circle cx="${f1(80 - heart.r * 0.3)}" cy="${f1(80 - heart.r * 0.3)}" r="${f1(heart.r * 0.4)}" fill="#FFFFFF" fill-opacity=".4"/>`;
  if (heart.kind === "seeds") {
    const count = Math.round(heart.r * 2.4);
    let dots = "";
    for (let i = 1; i <= count; i++) {
      const r = (heart.r - 2) * Math.sqrt(i / count);
      const a = i * 2.39996;
      dots += `<circle cx="${f1(80 + r * Math.cos(a))}" cy="${f1(80 + r * Math.sin(a))}" r="${f1(Math.max(1, heart.r * 0.085))}" fill="${shade(c, i % 3 === 0 ? 0.45 : i % 3 === 1 ? -0.3 : 0.1)}"/>`;
    }
    return base + dots;
  }
  let stamens = "";
  const n = 9;
  const reach = heart.r + 10;
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2 + 0.3;
    const x = 80 + Math.cos(a) * reach;
    const y = 80 + Math.sin(a) * reach;
    stamens += `<path d="M80 80L${f1(x)} ${f1(y)}" stroke="${shade(c, 0.1)}" stroke-width="1.5" stroke-linecap="round"/><circle cx="${f1(x)}" cy="${f1(y)}" r="2.6" fill="${shade(c, 0.4)}"/>`;
  }
  return base + stamens;
}

export function buildBloomsSvg(options: BloomsOptions = {}) {
  const bloom = resolveBloom(options);
  const motion = MOTIONS.includes(options.motion!) ? options.motion! : "auto";
  const palette = BLOOM_PALETTES.includes(options.palette!) ? options.palette! : "natural";
  const tile = BLOOM_TILES.includes(options.tile!) ? options.tile! : "none";
  const t = (hex: string) => bloomTint(hex, palette);
  const main = t(bloom.colour);
  const uid = `${P}-bl-${bloom.id}-${palette}`;

  let defs = `<radialGradient id="${uid}h" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="${main}" stop-opacity=".5"/><stop offset="1" stop-color="${main}" stop-opacity="0"/></radialGradient>`;
  const layers = bloom.layers.map((layer, k) => {
    const c = t(layer.c);
    const core = t(layer.core ?? shade(layer.c, -0.5));
    const stops = layer.stops
      ? layer.stops.map((hex, i, all) => `<stop offset="${f1(i / (all.length - 1))}" stop-color="${t(hex)}"/>`).join("")
      : `<stop offset="0" stop-color="${core}"/><stop offset=".5" stop-color="${c}"/><stop offset="1" stop-color="${shade(c, 0.4)}"/>`;
    defs += `<linearGradient id="${uid}${k}" x1="0" y1="1" x2="0" y2="0">${stops}</linearGradient>`;
    const d = petal(layer.shape ?? "round", layer.len, layer.wid);
    const edge = `stroke="${shade(c, -0.55)}" stroke-opacity=".4" stroke-width=".8" stroke-linejoin="round"`;
    const vein = layer.wid > 12 ? `<path d="M0 ${f1(-layer.len * 0.1)}L0 ${f1(-layer.len * 0.68)}" stroke="#FFFFFF" stroke-opacity=".22" stroke-width="1" stroke-linecap="round"/>` : "";
    const glow = layer.dots ? [0.25, 0.45, 0.64, 0.8].map((q, i) => `<circle cx="0" cy="${f1(-layer.len * q)}" r="${f1(2.1 - i * 0.3)}" fill="${t(layer.dots!)}"/>`).join("") : "";
    const alpha = layer.alpha ? ` fill-opacity="${layer.alpha}"` : "";
    let petals = "";
    let ghosts = "";
    for (let p = 0; p < layer.n; p++) {
      const angle = f1((layer.rot ?? 0) + (p * 360) / layer.n);
      petals += `<g transform="translate(80 80) rotate(${angle})"><path d="${d}" fill="url(#${uid}${k})"${alpha} ${edge}/>${vein}${glow}</g>`;
      if (layer.ghost) ghosts += `<g transform="translate(83 80) rotate(${angle})"><path d="${d}" fill="${t(layer.ghost)}"/></g>`;
    }
    return (ghosts ? `<g data-part="glitch" opacity=".55">${ghosts}</g>` : "") + `<g data-part="layer" data-i="${k}">${petals}</g>`;
  }).join("");

  const heartColour = t(bloom.heart.c);
  const buddy = bloom.buddy;
  const sparks = buddy?.sparks?.length ? buddy.sparks : ["#FFE27A"];
  const motes = MOTES.map(([x, y], i) => bloom.bubbles
    ? `<circle data-part="mote" data-i="${i}" cx="${x}" cy="${y}" r="${4 + (i % 2) * 2}" fill="#FFFFFF" fill-opacity=".14" stroke="#FFFFFF" stroke-opacity=".75" stroke-width="1" opacity="0"/>`
    : `<circle data-part="mote" data-i="${i}" cx="${x}" cy="${y}" r="${buddy ? 3.4 : 2.6}" fill="${t(sparks[i % sparks.length])}" opacity="0"/>`).join("");
  let drawn = layers;
  let heart = `<g data-part="heart">${drawHeart(bloom.heart, heartColour)}</g>`;
  if (bloom.art) {
    const a = drawArt(bloom.art, uid, t);
    defs += a.defs;
    drawn = a.body;
    heart = "";
  }
  let behind = "";
  let front = "";
  if (buddy) {
    if (buddy.leaf) {
      defs += `<linearGradient id="${uid}f" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${t("#45D660")}"/><stop offset="1" stop-color="${t("#0F8A32")}"/></linearGradient>`;
      behind = [200, 120, 330].map((a) => `<g transform="translate(80 80) rotate(${a}) translate(34 0)"><path d="M0 0C12 -13 32 -11 44 4C30 20 10 18 0 0Z" fill="url(#${uid}f)" stroke="${t("#0B6A24")}" stroke-opacity=".5" stroke-width=".8"/><path d="M4 2L36 4" stroke="#FFFFFF" stroke-opacity=".3" stroke-width="1"/></g>`).join("");
    }
    if (buddy.disc) heart = `<g data-part="heart"><circle cx="80" cy="80" r="17" fill="${t(buddy.disc)}"/><circle cx="76" cy="75" r="5" fill="#FFFFFF" fill-opacity=".18"/></g>${heart}`;
    front =
      `<ellipse cx="64" cy="56" rx="17" ry="8" transform="rotate(-32 64 56)" fill="#FFFFFF" fill-opacity=".24"/>` +
      (buddy.crown ? `<path d="M64 27L66 12L73 20L80 7L87 20L94 12L96 27Z" fill="${t("#FFC93C")}" stroke="${t("#B8860B")}" stroke-width="1.2" stroke-linejoin="round"/><circle cx="80" cy="7" r="2.2" fill="${t("#FF6FB1")}"/>` : "");
  }
  // The ring is drawn twice, in sync: its far half behind the flower and its near half in front, so it passes round it.
  const ringPath = (half: "back" | "front") => `<g transform="rotate(-18 80 80)"><ellipse data-part="orbit" clip-path="url(#${uid}${half === "back" ? "ob" : "of"})" cx="80" cy="82" rx="68" ry="22" fill="none" stroke="${t(buddy!.ring!)}" stroke-width="3.2" stroke-linecap="round" stroke-dasharray="190 90" stroke-opacity="${half === "back" ? ".6" : ".95"}"/></g>`;
  if (buddy?.ring) defs += `<clipPath id="${uid}ob" clipPathUnits="userSpaceOnUse"><rect x="0" y="0" width="160" height="82"/></clipPath><clipPath id="${uid}of" clipPathUnits="userSpaceOnUse"><rect x="0" y="82" width="160" height="78"/></clipPath>`;
  const orbit = buddy?.ring ? ringPath("front") : "";
  const orbitBack = buddy?.ring ? ringPath("back") : "";
  const art =
    `<circle cx="80" cy="80" r="70" fill="url(#${uid}h)"/>` + orbitBack +
    `<g data-part="body">${behind}${drawn}${front}${heart}</g>` +
    orbit + motes;

  const tileFill = luma(main) < 70 ? "#3B3B4A" : mix(main, "#000000", 0.8);
  const tileShape = {
    none: "",
    circle: `<circle cx="80" cy="80" r="76" fill="${tileFill}"/>`,
    squircle: `<rect x="6" y="6" width="148" height="148" rx="42" fill="${tileFill}"/>`,
    square: `<rect x="4" y="4" width="152" height="152" rx="30" fill="${tileFill}"/>`,
  }[tile];
  const placed = tile === "none" ? art : `<g transform="translate(80 80) scale(.74) translate(-80 -80)">${art}</g>`;

  const data = `data-${P}`;
  const dataAttributes: Record<string, string> = {
    [data]: "blooms",
    [`${data}-bloom`]: bloom.id,
    [`${data}-motion`]: motion,
    [`${data}-phase`]: String(hashSeed(`${bloom.seed}::${bloom.id}::phase`) % 6),
  };
  const titleText = typeof options.title === "string" ? options.title.trim() || undefined : options.title === true ? options.name?.trim() || bloom.name : undefined;
  return { bloom, viewBox: "0 0 160 160", motion, dataAttributes, innerMarkup: `<defs>${defs}</defs>${tileShape}${placed}`, titleText };
}

/** The rules for Blooms: petals that sway in turn, a pulsing heart, rising pollen, and a bloom on hover. */
export function buildBloomsStylesheet({ motions = ["auto", "hover", "always"] }: { motions?: readonly AvatarMotion[] } = {}): string {
  const R = `[data-${P}="blooms"]`;
  const part = (n: string) => `[data-part="${n}"]`;
  const motion = (m: string) => `[data-${P}-motion="${m}"]`;
  const css =
    `${R}{overflow:visible;-webkit-tap-highlight-color:transparent}` +
    `${R} [data-part]{transform-box:fill-box;transform-origin:center}` +
    // An interactive flower leans toward the pointer, and its heart looks that way: the tracker writes -1 to 1.
    `${R} ${part("body")}{transform-box:view-box;transform-origin:80px 80px;translate:calc(var(--${P}-nx,0)*3px) calc(var(--${P}-ny,0)*3px);rotate:calc(var(--${P}-nx,0)*6deg)}` +
    `${R} ${part("heart")}{translate:calc(var(--${P}-nx,0)*2.5px) calc(var(--${P}-ny,0)*2.5px)}` +
    `${R}[data-${P}-interactive]{cursor:pointer}` +
    [0, 1, 2, 3, 4, 5].map((i) => `${R}[data-${P}-phase="${i}"]{--${P}-bl:-${(i * 0.9).toFixed(2)}s}`).join("");

  const looping = (s: string) => {
    const delay = `animation-delay:var(--${P}-bl,0s)`;
    return (
      `${s} ${part("body")}{animation:${P}-bl-sway 6s ease-in-out infinite;${delay}}` +
      `${s} ${part("layer")}{animation:${P}-bl-ring 4.4s ease-in-out infinite alternate;${delay}}` +
      `${s} ${part("layer")}:nth-of-type(even){animation-direction:alternate-reverse}` +
      `${s} ${part("heart")}{animation:${P}-bl-pulse 3.2s ease-in-out infinite;${delay}}` +
      `${s} ${part("mote")}{animation:${P}-bl-mote 4.2s ease-in infinite}` +
      `${s} ${part("eye")}{animation:${P}-bl-blink 4.6s ease-in-out infinite;${delay}}` +
      `${s} ${part("orbit")}{animation:${P}-bl-orbit 7s linear infinite}` +
      `${s} ${part("star")}{animation:${P}-bl-star 3s ease-in-out infinite}` +
      `${s} ${part("flick")}{animation:${P}-bl-flick .9s steps(1) infinite}` +
      `${s} ${part("glitch")}{animation:${P}-bl-glitch 2.6s steps(1) infinite}` +
      `${s}[data-${P}-bloom="pyro"] ${part("layer")}{animation:${P}-bl-flame 1.5s ease-in-out infinite alternate}` +
      Array.from({ length: 8 }, (_, i) => `${s} ${part("star")}[data-i="${i}"]{animation-delay:-${(i * 0.7).toFixed(1)}s}`).join("") +
      Array.from({ length: 4 }, (_, i) => `${s} ${part("mote")}[data-i="${i}"]{animation-delay:${(i * 1.05).toFixed(2)}s}`).join("") +
      Array.from({ length: 4 }, (_, i) => `${s} ${part("layer")}[data-i="${i}"]{animation-duration:${(4.4 + i * 0.7).toFixed(1)}s}`).join("")
    );
  };
  const reacting = (s: string) =>
    `${s}:is(:hover,:focus-visible) ${part("body")}{animation:${P}-bl-bloom 1s ease-in-out infinite}` +
    `${s}:is(:hover,:focus-visible) ${part("layer")}{animation-duration:1.3s}` +
    `${s}[data-${P}-pop][data-${P}-pop] ${part("body")}{animation:${P}-bl-pop .6s ease-out}`;

  const scoped: string[] = [];
  if (motions.includes("auto") || motions.includes("hover")) {
    const loops = [motions.includes("auto") && motion("auto"), motions.includes("hover") && `${motion("hover")}:is(:hover,:focus-visible)`].filter(Boolean).join(",");
    const reacts = [motions.includes("auto") && motion("auto"), motions.includes("hover") && motion("hover")].filter(Boolean).join(",");
    scoped.push(`@media (prefers-reduced-motion:no-preference){${looping(`${R}:is(${loops})`)}${reacting(`${R}:is(${reacts})`)}}`);
  }
  if (motions.includes("always")) scoped.push(looping(`${R}${motion("always")}`) + reacting(`${R}${motion("always")}`));
  if (!scoped.length) return css;
  return (
    css + scoped.join("") +
    `@keyframes ${P}-bl-sway{0%,100%{transform:rotate(-2deg)}50%{transform:rotate(2deg)}}` +
    `@keyframes ${P}-bl-ring{0%{transform:rotate(-5deg) scale(.98)}100%{transform:rotate(5deg) scale(1.03)}}` +
    `@keyframes ${P}-bl-pulse{0%,100%{transform:scale(1)}50%{transform:scale(1.12)}}` +
    `@keyframes ${P}-bl-mote{0%{transform:translateY(10px) scale(.4);opacity:0}30%{opacity:.95}100%{transform:translateY(-22px) scale(1);opacity:0}}` +
    `@keyframes ${P}-bl-blink{0%,92%,100%{transform:scaleY(1)}96%{transform:scaleY(.1)}}` +
    `@keyframes ${P}-bl-orbit{to{stroke-dashoffset:-280}}` +
    `@keyframes ${P}-bl-star{0%,100%{opacity:.25}50%{opacity:1}}` +
    `@keyframes ${P}-bl-flick{0%{opacity:1}20%{opacity:.45}35%{opacity:1}55%{opacity:.6}75%{opacity:1}}` +
    `@keyframes ${P}-bl-glitch{0%,100%{transform:translate(0,0)}20%{transform:translate(-4px,1px)}28%{transform:translate(0,0)}62%{transform:translate(5px,-1px)}68%{transform:translate(0,0)}}` +
    `@keyframes ${P}-bl-flame{0%{transform:rotate(-4deg) scale(.97,1.03)}100%{transform:rotate(4deg) scale(1.04,.98)}}` +
    `@keyframes ${P}-bl-bloom{0%,100%{transform:scale(1)}40%{transform:scale(1.12) rotate(10deg)}70%{transform:scale(.97) rotate(-6deg)}}` +
    `@keyframes ${P}-bl-pop{0%{transform:scale(1)}30%{transform:scale(1.2) rotate(-12deg)}65%{transform:scale(.95) rotate(5deg)}100%{transform:scale(1)}}`
  );
}
export const bloomsCssForMotion = (motion: AvatarMotion): string => buildBloomsStylesheet({ motions: motion === "off" ? [] : [motion] });

/** A flower as an SVG string. */
export function renderBloomsSvg({ size = 40, embedStyles = true, nonce, ...options }: RenderBloomsOptions = {}): string {
  const built = buildBloomsSvg(options);
  const sized = escapeXml(String(size));
  const label = built.titleText ? escapeXml(built.titleText) : "";
  const a11y = label ? ` role="img" aria-label="${label}"` : ' aria-hidden="true"';
  const data = Object.entries(built.dataAttributes).map(([k, v]) => ` ${k}="${v}"`).join("");
  const style = embedStyles ? `<style${nonce ? ` nonce="${escapeXml(nonce)}"` : ""}>${bloomsCssForMotion(built.motion)}</style>` : "";
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${built.viewBox}" width="${sized}" height="${sized}" fill="none"${a11y}${data}>${label ? `<title>${label}</title>` : ""}${style}${built.innerMarkup}</svg>`;
}
