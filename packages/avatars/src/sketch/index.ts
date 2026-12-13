/**
 * Hand-drawn characters. The art is a picture; the eyes are redrawn on top so they can blink and look around.
 * No React and no pictures here: import the characters you want from "persona-avatars/sketch/faces/<slug>".
 */
import { BRAND } from "../brand.js";
import { escapeXml } from "../engine/color.js";

export { SKETCH_SLUGS } from "../generated/sketch/slugs.js";

const P = BRAND.prefix;
const S = `${P}-sk`;

/** In the 160 unit space of the drawing. `skin` covers the eye that is part of the picture. */
export interface SketchEye {
  x: number;
  y: number;
  rx: number;
  ry: number;
  skin: string;
}

export interface SketchFace {
  slug: string;
  name: string;
  /** A data URI, or any URL of a square picture with a transparent background. */
  image: string;
  /** Empty for characters drawn with closed eyes: they breathe and turn, but do not blink. */
  eyes: readonly SketchEye[];
}

export interface SketchOptions {
  /** Put a light rounded tile behind the character. */
  tile?: boolean;
  /** Include the animation CSS in the SVG. Turn off when "persona-avatars/styles.css" is loaded. */
  embedStyles?: boolean;
}

export interface RenderSketchOptions extends SketchOptions {
  size?: number | string;
  /** Accessible name. Without one the drawing is hidden from screen readers. */
  title?: string;
  nonce?: string;
}

/** Blink and breathing. The --pa-* values are set by trackPointer; without it the character still moves. */
export function buildSketchStylesheet(): string {
  return (
    `.${S}{overflow:visible;display:inline-block;vertical-align:middle}` +
    `.${S}-turn{transform-origin:80px 150px;transform:translate(calc(var(--${P}-hx,0px)*1.4),calc(var(--${P}-hy,0px)*1.4)) rotate(calc(var(--${P}-rot,0deg)*1.3))}` +
    `.${S}-gaze{transform:translate(var(--${P}-ix,0px),var(--${P}-iy,0px))}` +
    `@media (prefers-reduced-motion:no-preference){` +
    `.${S}-breathe{transform-origin:80px 160px;animation:${S}-breathe 4.2s ease-in-out infinite}` +
    `.${S}-lid{transform-box:fill-box;transform-origin:center;animation:${S}-blink 4.8s infinite}` +
    [1, 2, 3, 4].map((i) => `.${S}-beat${i} :is(.${S}-breathe,.${S}-lid){animation-delay:-${(i * 0.93).toFixed(2)}s}`).join("") +
    `}` +
    `@keyframes ${S}-breathe{50%{transform:translateY(-1.6px) rotate(-1.2deg) scale(1.012,1.02)}}` +
    `@keyframes ${S}-blink{0%,93%,100%{transform:scaleY(1)}95.5%{transform:scaleY(.08)}}`
  );
}

/** Class and inner markup of the SVG, for renderers that make the element themselves. */
export function buildSketch({ slug, image, eyes }: SketchFace, { tile = false, embedStyles = true }: SketchOptions = {}, nonce?: string) {
  const beat = [...slug].reduce((sum, c) => sum + c.charCodeAt(0), 0) % 5;
  const drawn = eyes
    .map(({ x, y, rx, ry, skin }) => {
      const [cx, cy, w, h] = [Number(x), Number(y), Number(rx), Number(ry)];
      return (
        `<ellipse cx="${cx}" cy="${cy}" rx="${(w + 0.9).toFixed(2)}" ry="${(h + 0.9).toFixed(2)}" fill="${escapeXml(skin)}"/>` +
        `<g class="${S}-gaze"><g class="${S}-lid"><ellipse cx="${cx}" cy="${cy}" rx="${w}" ry="${h}" fill="#111"/>` +
        `<circle cx="${(cx + w * 0.3).toFixed(2)}" cy="${(cy - h * 0.35).toFixed(2)}" r="${(w * 0.28).toFixed(2)}" fill="#fff"/></g></g>`
      );
    })
    .join("");
  const style = embedStyles ? `<style${nonce ? ` nonce="${escapeXml(nonce)}"` : ""}>${buildSketchStylesheet()}</style>` : "";
  return {
    viewBox: "0 0 160 160",
    className: `${S} ${S}-beat${beat}`,
    innerMarkup:
      style +
      (tile ? `<rect width="160" height="160" rx="40" fill="#fdfdfc"/>` : "") +
      `<g class="${S}-turn"><g class="${S}-breathe"><image href="${escapeXml(image)}" width="160" height="160"/>${drawn}</g></g>`,
  };
}

/** The character as an SVG string. */
export function renderSketchSvg(face: SketchFace, { size, title, nonce, ...options }: RenderSketchOptions = {}): string {
  const { viewBox, className, innerMarkup } = buildSketch(face, options, nonce);
  const sized = size === undefined ? "" : ` width="${escapeXml(String(size))}" height="${escapeXml(String(size))}"`;
  const named = title ? ` role="img" aria-label="${escapeXml(title)}"` : ` aria-hidden="true"`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${viewBox}" class="${className}"${sized}${named}>${innerMarkup}</svg>`;
}
