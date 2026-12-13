import eyes from "./sketch-eyes.json";
import list from "./sketch-list.json";

/**
 * Hand-drawn characters, cut from the sticker sheets by scripts/slice-sketch.mjs. The art is a flat picture;
 * the eyes (found by scripts/find-eyes.mjs) are redrawn on top so they can blink and look around.
 */
export const SKETCH = list.map(({ slug, name }) => ({ slug, name, image: `/sketch/${slug}.webp` }));

type Eye = { x: number; y: number; rx: number; ry: number; skin: string };
const EYES: Record<string, Eye[]> = eyes;

/** The live drawing. It reads the same custom properties as the portraits, so trackPointer drives it. */
export function renderSketchSvg(slug: string, { tile = false } = {}): string {
  const beat = [...slug].reduce((sum, c) => sum + c.charCodeAt(0), 0) % 5;
  const drawn = (EYES[slug] ?? [])
    .map(
      ({ x, y, rx, ry, skin }) =>
        `<ellipse cx="${x}" cy="${y}" rx="${rx + 0.9}" ry="${ry + 0.9}" fill="${skin}"/>` +
        `<g class="sk-gaze"><g class="sk-lid"><ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="#111"/>` +
        `<circle cx="${x + rx * 0.3}" cy="${y - ry * 0.35}" r="${(rx * 0.28).toFixed(2)}" fill="#fff"/></g></g>`,
    )
    .join("");
  return (
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 160" class="sk sk-beat${beat}" aria-hidden="true">` +
    (tile ? `<rect width="160" height="160" rx="40" fill="#fdfdfc"/>` : "") +
    `<g class="sk-turn"><g class="sk-breathe"><image href="/sketch/cut/${slug}.webp" width="160" height="160"/>${drawn}</g></g></svg>`
  );
}
