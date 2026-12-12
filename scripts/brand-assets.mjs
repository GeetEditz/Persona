// Static exports of the mark for places that cannot run JavaScript. Run: npm run brand-assets (needs ffmpeg).
import { execFileSync } from "node:child_process";
import { mkdir, mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { Resvg } from "@resvg/resvg-js";
import { MARK_COLORS, renderMarkSvg } from "@persona/avatars/mark";
import { BLINK_MS } from "../packages/avatars/dist/engine/timeline.js";

const root = fileURLToPath(new URL("..", import.meta.url));
const at = (...parts) => path.join(root, ...parts);
const png = (svg, width) => new Resvg(svg, { fitTo: { mode: "width", value: width }, font: { loadSystemFonts: true } }).render().asPng();
const mark = (options) => renderMarkSvg({ motion: "off", embedStyles: false, ...options });
const nest = (svg, x, y, size) => svg.replace(/width="[^"]*" height="[^"]*"/, `x="${x}" y="${y}" width="${size}" height="${size}"`);
await mkdir(at("public/brand"), { recursive: true });
await mkdir(at("docs/brand"), { recursive: true });

// Tab icon: blinks where browsers animate SVG favicons, static everywhere else.
const blink = "<style>@keyframes pm-blink{0%,91%,97%,100%{transform:scaleY(1)}94%{transform:scaleY(.08)}}.pm-eyes{animation:pm-blink 4.4s linear infinite;transform-box:fill-box;transform-origin:center}@media (prefers-reduced-motion:reduce){.pm-eyes{animation:none}}</style>";
await writeFile(at("app/icon.svg"), mark({ size: 64 }).replace(/(<svg[^>]*>)/, `$1${blink}`).replace('data-part="eyes"', 'data-part="eyes" class="pm-eyes"') + "\n");

// favicon.ico: PNG images behind a small directory.
const sizes = [16, 32, 48];
const images = sizes.map((size) => png(mark({ size }), size));
const header = Buffer.alloc(6 + 16 * sizes.length);
header.writeUInt16LE(1, 2);
header.writeUInt16LE(sizes.length, 4);
let offset = header.length;
sizes.forEach((size, i) => {
  const entry = 6 + 16 * i;
  header.writeUInt8(size, entry);
  header.writeUInt8(size, entry + 1);
  header.writeUInt16LE(1, entry + 4);
  header.writeUInt16LE(32, entry + 6);
  header.writeUInt32LE(images[i].length, entry + 8);
  header.writeUInt32LE(offset, entry + 12);
  offset += images[i].length;
});
await writeFile(at("app/favicon.ico"), Buffer.concat([header, ...images]));

// Home screen icons need an opaque square.
const tile = (size) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="${size}" height="${size}"><rect width="100" height="100" fill="#000"/>${nest(mark({}), 10, 10, 80)}</svg>`;
await writeFile(at("app/apple-icon.png"), png(tile(180), 180));
for (const size of [192, 512]) await writeFile(at(`public/icon-${size}.png`), png(tile(size), size));

// Social card.
await writeFile(at("app/opengraph-image.png"), png(
  `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630">` +
  `<rect width="1200" height="630" fill="#000"/>${nest(mark({}), 225, 180, 270)}` +
  `<text x="510" y="355" font-family="Segoe UI, Helvetica, Arial, sans-serif" font-size="128" font-weight="800" letter-spacing="-5" fill="#f2f2f0">persona</text></svg>`, 1200));

// Legibility sheet at the three checked sizes.
const rows = ["light", "dark"].map((theme, row) => {
  const y = row * 180;
  const ink = theme === "light" ? "#1d1c1f" : "#f2f2f0";
  return `<rect y="${y}" width="420" height="180" fill="${MARK_COLORS[theme].bg}"/>` + [[128, 20], [28, 220], [16, 330]].map(([size, x]) =>
    `${nest(mark({ theme }), x, y + 145 - size, size)}<text x="${x + size / 2}" y="${y + 168}" text-anchor="middle" font-family="Segoe UI, Arial" font-size="13" fill="${ink}">${size}px</text>`).join("");
}).join("");
await writeFile(at("docs/brand/mark-sizes.png"), png(`<svg xmlns="http://www.w3.org/2000/svg" width="420" height="360">${rows}</svg>`, 840));

// 3 second loop: blink, glance, smile.
const FPS = 25;
const ramp = (t, start, end) => Math.min(1, Math.max(0, (t - start) / (end - start)));
const ease = (v) => v * v * (3 - 2 * v);
const pulse = (t, start, end, edge) => ease(ramp(t, start, start + edge)) - ease(ramp(t, end - edge, end));
function frame(t) {
  const blink = BLINK_MS / 1000;
  const closed = 1 - 0.92 * pulse(t, 0.45, 0.45 + blink * 1.6, blink * 0.8);
  const gaze = 2.2 * pulse(t, 0.95, 1.85, 0.2);
  const smile = pulse(t, 2.0, 2.85, 0.25);
  const eyes = `translate(32 22) scale(1 ${closed.toFixed(3)}) translate(-32 -22)`;
  return mark({ size: 480 })
    .replace('data-part="eyes"', `data-part="eyes" transform="${eyes}"`)
    .replaceAll('data-part="gaze"', `data-part="gaze" transform="translate(${gaze.toFixed(2)} 0)"`)
    .replace('data-part="mouth-rest"', `data-part="mouth-rest" opacity="${(1 - smile).toFixed(3)}"`)
    .replace('data-part="mouth-hover" opacity="0"', `data-part="mouth-hover" opacity="${smile.toFixed(3)}"`);
}
const dir = await mkdtemp(path.join(tmpdir(), "persona-frames-"));
try {
  for (let i = 0; i < FPS * 3; i++) {
    const card = `<svg xmlns="http://www.w3.org/2000/svg" width="480" height="480"><rect width="480" height="480" fill="#000"/>${nest(frame(i / FPS), 40, 40, 400)}</svg>`;
    await writeFile(path.join(dir, `f${String(i).padStart(3, "0")}.png`), png(card, 480));
  }
  const input = ["-y", "-loglevel", "error", "-framerate", String(FPS), "-i", path.join(dir, "f%03d.png")];
  execFileSync("ffmpeg", [...input, "-vf", "split[a][b];[a]palettegen=stats_mode=full[p];[b][p]paletteuse", "-loop", "0", at("public/brand/persona-mark.gif")]);
  execFileSync("ffmpeg", [...input, "-c:v", "libx264", "-pix_fmt", "yuv420p", "-movflags", "+faststart", at("public/brand/persona-mark.mp4")]);
} finally {
  await rm(dir, { recursive: true, force: true });
}
console.log("Brand assets written.");
