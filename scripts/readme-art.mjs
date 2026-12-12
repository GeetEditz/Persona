// Animated artwork for the README, drawn by the library itself. Run: npm run readme-art
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { PALETTES, buildAvatarStylesheet, renderAvatarSvg } from "@persona/avatars/core";
import catalog from "@persona/avatars/catalog" with { type: "json" };

const out = new URL("../docs/readme/", import.meta.url);
await mkdir(out, { recursive: true });
const css = buildAvatarStylesheet({ motions: ["always"] });
const SHAPES = ["circle", "squircle", "square"];
const FONT = 'font-family="ui-sans-serif,system-ui,Segoe UI,Helvetica,Arial,sans-serif"';
const GREY = "#8b949e";
let serial = 0;

const face = (x, y, size, options) =>
  renderAvatarSvg({ motion: "always", embedStyles: false, ...options, size, idPrefix: `r${++serial}` })
    .replace("<svg ", `<svg x="${x}" y="${y}" `);
const text = (x, y, value, size = 13, fill = GREY, weight = 500) =>
  `<text x="${x}" y="${y}" text-anchor="middle" ${FONT} font-size="${size}" font-weight="${weight}" fill="${fill}">${value}</text>`;
const sheet = (name, width, height, body) =>
  writeFile(new URL(name, out), `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}"><style>${css}</style>${body}</svg>\n`);

// Banner: mark, name and a line-up in mixed shapes, on the site's horizon glow.
const logo = (await readFile(new URL("../app/icon.svg", import.meta.url), "utf8")).replace("<svg ", '<svg x="552" y="34" width="96" height="96" ');
const lineUp = ["aarav", "mei", "amara", "harpreet", "fatima", "kwame", "elena", "kenji", "ananya", "george"];
await sheet("banner.svg", 1200, 420,
  `<defs><radialGradient id="glow" cx="50%" cy="90%" r="115%"><stop offset="40%" stop-color="#000"/><stop offset="100%" stop-color="#132450"/></radialGradient></defs>` +
  `<rect width="1200" height="420" rx="24" fill="url(#glow)"/>${logo}` +
  text(600, 196, "Persona", 62, "#f2f2f0", 800) +
  text(600, 232, "Professional animated SVG portraits, made from a name or an ID", 19, "#9b9ea6") +
  lineUp.map((slug, i) => face(62 + i * 109, 278 + (i % 2) * 18, 94, { avatar: `executive/${slug}`, shape: SHAPES[i % 3] })).join(""));

await sheet("pack.svg", 960, 544, catalog.map((entry, i) => {
  const x = (i % 8) * 120 + 8;
  const y = Math.floor(i / 8) * 136 + 6;
  return face(x, y, 104, { avatar: entry.id }) + text(x + 52, y + 123, entry.name);
}).join(""));

await sheet("states.svg", 960, 180, ["idle", "talking", "thinking", "listening", "happy"].map((state, i) =>
  face(i * 192 + 36, 10, 120, { avatar: "executive/priya", state }) + text(i * 192 + 96, 162, state, 15)).join(""));

await sheet("shapes.svg", 960, 170, ["circle", "squircle", "square"].map((shape, i) =>
  face(i * 240 + 180, 10, 120, { avatar: "executive/sofia", shape }) + text(i * 240 + 240, 156, shape, 15)).join(""));

await sheet("palettes.svg", 960, 150, Object.keys(PALETTES).map((palette, i) =>
  face(i * 137 + 17, 10, 100, { avatar: "executive/omar", colors: palette, shape: "squircle" }) + text(i * 137 + 67, 136, palette, 14)).join(""));

console.log(`README art written to ${fileURLToPath(out)}`);
