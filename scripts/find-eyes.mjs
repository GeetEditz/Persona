// Finds the dot eyes in each hand-drawn character so the site can redraw them live: node scripts/find-eyes.mjs
// Writes lib/sketch-eyes.json, in the 160 unit space of the avatar rig. Fixes by hand go in FIXES below.
import { readFileSync, writeFileSync } from "node:fs";
import sharp from "sharp";

const SIZE = 320;
/** slug → eyes as [x, y, rx, ry] in 320px image coordinates, or [] to leave the drawing's own eyes alone. */
const FIXES = JSON.parse(readFileSync("scripts/eye-fixes.json", "utf8"));
const list = JSON.parse(readFileSync("lib/sketch-list.json", "utf8"));
const out = {};

for (const { slug } of list) {
  const { data } = await sharp(`public/sketch/cut/${slug}.webp`).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const lum = (i) => 0.3 * data[i * 4] + 0.59 * data[i * 4 + 1] + 0.11 * data[i * 4 + 2];
  const dark = (i) => data[i * 4 + 3] > 200 && lum(i) < 90;
  const seen = new Uint8Array(SIZE * SIZE);
  const found = [];
  for (let start = 0; start < SIZE * SIZE; start++) {
    if (seen[start] || !dark(start)) continue;
    const pixels = [start];
    seen[start] = 1;
    for (let n = 0; n < pixels.length; n++) {
      const i = pixels[n];
      for (const j of [i - 1, i + 1, i - SIZE, i + SIZE]) if (j >= 0 && j < SIZE * SIZE && !seen[j] && dark(j)) { seen[j] = 1; pixels.push(j); }
    }
    if (pixels.length < 40 || pixels.length > 420) continue;
    const xs = pixels.map((i) => i % SIZE);
    const ys = pixels.map((i) => Math.floor(i / SIZE));
    const [left, right, top, bottom] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
    const w = right - left + 1;
    const h = bottom - top + 1;
    const cx = (left + right) / 2;
    const cy = (top + bottom) / 2;
    // A dot eye: a small solid upright oval, high up, on the side the face looks to.
    if (w < 7 || w > 22 || h < 9 || h > 30 || h < w * 0.9 || pixels.length / (w * h) < 0.62) continue;
    if (cy < SIZE * 0.2 || cy > SIZE * 0.66 || cx < SIZE * 0.38 || cx > SIZE * 0.85) continue;
    // With skin all round it.
    const ring = [];
    for (let a = 0; a < 16; a++) {
      const t = (a / 16) * Math.PI * 2;
      const x = Math.round(cx + Math.cos(t) * (w / 2 + 4));
      const y = Math.round(cy + Math.sin(t) * (h / 2 + 4));
      ring.push(y * SIZE + x);
    }
    const skin = ring.filter((i) => data[i * 4 + 3] > 200 && lum(i) > 105);
    if (skin.length < 13) continue;
    skin.sort((a, b) => lum(a) - lum(b));
    found.push({ x: cx, y: cy, rx: w / 2, ry: h / 2, skin: skin[Math.floor(skin.length * 0.6)], fill: pixels.length / (w * h) });
  }
  // At most a pair, level with each other.
  found.sort((a, b) => b.fill - a.fill);
  let eyes = found.slice(0, 1);
  const mate = found.slice(1).find((e) => Math.abs(e.y - eyes[0].y) < 12 && Math.abs(e.x - eyes[0].x) > 18 && Math.abs(e.x - eyes[0].x) < 70);
  if (mate) eyes.push(mate);

  if (FIXES[slug]) {
    eyes = FIXES[slug].map(([x, y, rx, ry]) => {
      // Skin colour from just below the eye.
      const i = Math.round(y + ry + 5) * SIZE + Math.round(x);
      return { x, y, rx, ry, skin: i };
    });
  }
  out[slug] = eyes.map((e) => ({
    x: +(e.x / 2).toFixed(1), y: +(e.y / 2).toFixed(1), rx: +(e.rx / 2).toFixed(1), ry: +(e.ry / 2).toFixed(1),
    skin: `#${[0, 1, 2].map((c) => data[e.skin * 4 + c].toString(16).padStart(2, "0")).join("")}`,
  }));
}

writeFileSync("lib/sketch-eyes.json", `${JSON.stringify(out)}\n`);
console.log(`eyes found: ${Object.values(out).filter((e) => e.length).length} of ${list.length}`);
console.log(`none: ${Object.entries(out).filter(([, e]) => !e.length).map(([s]) => s).join(" ")}`);
