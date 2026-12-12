// Compiles assets/executive/parts/<slot>/<part>.svg into src/generated/executive.ts.
// Each source file is a previewable SVG made only of <g data-layer="..."> groups.
import { mkdir, readFile, readdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const pkgDir = fileURLToPath(new URL("..", import.meta.url));
const assets = path.join(pkgDir, "assets");
const outDir = path.join(pkgDir, "src", "generated");

const tones = JSON.parse(await readFile(path.join(assets, "tones.json"), "utf8"));

// Sentinel colours used in the sources, swapped for tokens at compile time.
const TOKENS = new Map(Object.entries(tones.sentinels).map(([name, hex]) => [hex.toUpperCase(), name]));
const FIXED = new Set(tones.fixed.map((c) => c.toUpperCase()));
const LAYERS = new Set(["hair-back", "body", "neck", "collar", "tie", "lapel", "hair-drape", "ears", "face", "mark", "nose", "beard", "mouth", "lids", "eyes", "brows", "glasses", "hair-front", "earrings"]);
const REQUIRED = {
  eyes: ['data-part="eyes"', 'data-part="gaze"', 'data-part="iris"'],
  brows: ['data-part="brows"'],
  mouth: ["neutral", "smile", "talk1", "talk2", "talk3"].map((m) => `data-mouth="${m}"`),
};
const FORBIDDEN = [/Gradient/i, /<filter/i, /\sstyle=/i, /<style/i, /<script/i, /<image/i, /<foreignObject/i, /\son\w+=/i, /href=/i];

const minify = (markup) => markup.replace(/<!--[\s\S]*?-->/g, "").replace(/>\s+</g, "><").replace(/\s{2,}/g, " ").replace(/\s*\/>/g, "/>").trim();

function extractLayers(source, file) {
  const body = source.replace(/<!--[\s\S]*?-->/g, "").match(/<svg\b[^>]*>([\s\S]*)<\/svg>/)?.[1];
  if (body === undefined) throw new Error(`${file}: not an SVG`);
  const layers = {};
  let i = 0;
  const tag = /<g\b[^>]*?(\/?)>|<\/g>/g;
  while (i < body.length) {
    const rest = body.slice(i);
    if (!rest.trim()) break;
    const open = rest.match(/^\s*<g data-layer="([a-z-]+)">/);
    if (!open) throw new Error(`${file}: content outside a data-layer group near "${rest.trim().slice(0, 60)}"`);
    const name = open[1];
    if (!LAYERS.has(name)) throw new Error(`${file}: unknown layer "${name}"`);
    const start = i + open[0].length;
    tag.lastIndex = start;
    let depth = 1;
    let match;
    while (depth && (match = tag.exec(body))) {
      if (match[0] === "</g>") depth--;
      else if (!match[1]) depth++;
    }
    if (depth) throw new Error(`${file}: unclosed layer "${name}"`);
    layers[name] = (layers[name] ?? "") + body.slice(start, match.index);
    i = tag.lastIndex;
  }
  return layers;
}

function tokenize(markup, file) {
  return markup.replace(/#[0-9a-fA-F]{3,8}\b/g, (hex) => {
    const key = hex.toUpperCase();
    if (TOKENS.has(key)) return `__t:${TOKENS.get(key)}__`;
    if (FIXED.has(key)) return hex;
    throw new Error(`${file}: unknown colour ${hex}`);
  });
}

async function compilePack(pack) {
  const partsDir = path.join(assets, pack, "parts");
  const parts = {};
  for (const slot of (await readdir(partsDir)).sort()) {
    parts[slot] = {};
    for (const name of (await readdir(path.join(partsDir, slot))).sort()) {
      if (!name.endsWith(".svg")) continue;
      const file = `${pack}/${slot}/${name}`;
      const source = await readFile(path.join(partsDir, slot, name), "utf8");
      for (const rule of FORBIDDEN) if (rule.test(source)) throw new Error(`${file}: forbidden markup ${rule}`);
      for (const needle of REQUIRED[slot] ?? []) if (!source.includes(needle)) throw new Error(`${file}: missing ${needle}`);
      const layers = extractLayers(source, file);
      parts[slot][name.slice(0, -4)] = Object.fromEntries(Object.entries(layers).map(([k, v]) => [k, minify(tokenize(v, file))]));
    }
  }
  const data = JSON.parse(await readFile(path.join(assets, "presets", `${pack}.json`), "utf8"));
  for (const preset of data.presets) {
    for (const [slot, value] of Object.entries(preset.recipe)) {
      const known = tones.colors[slot] ? Object.keys(tones.colors[slot]) : [...Object.keys(parts[slot] ?? {}), "none"];
      if (!known.includes(value)) throw new Error(`${pack}/${preset.id}: unknown ${slot} "${value}"`);
    }
  }
  return { id: pack, parts, colors: tones.colors, families: data.families, rules: data.rules, presets: data.presets };
}

// The brand mark obeys the same rules as the avatar art.
async function compileMark() {
  const file = "brand/persona-mark.svg";
  const source = await readFile(path.join(assets, file), "utf8");
  for (const rule of FORBIDDEN) if (rule.test(source)) throw new Error(`${file}: forbidden markup ${rule}`);
  if (!source.includes('viewBox="0 0 64 64"')) throw new Error(`${file}: viewBox must be 0 0 64 64`);
  const needed = ["intro", "lift", "head", "pose", "bust", "eyes", "eye-left", "eye-right", "gaze", "iris", "brows", "mouth-neutral", "mouth-smile"];
  for (const part of needed) if (!source.includes(`data-part="${part}"`)) throw new Error(`${file}: missing data-part="${part}"`);
  const body = source.match(/<svg\b[^>]*>([\s\S]*)<\/svg>/)?.[1];
  return minify(body).replace(/#[0-9a-fA-F]{3,8}\b/g, (hex) => {
    const token = { "#8162F8": "mark", "#0B0910": "ink" }[hex.toUpperCase()];
    if (!token) throw new Error(`${file}: unknown colour ${hex}`);
    return `__t:${token}__`;
  });
}

await mkdir(outDir, { recursive: true });
const mark = await compileMark();
const executive = await compilePack("executive");

const write = async (name, content) => {
  const target = path.join(outDir, name);
  if ((await readFile(target, "utf8").catch(() => null)) !== content) await writeFile(target, content, "utf8");
};
const header = "// Auto-generated by scripts/compile-art.mjs. Do not edit.\n";
const union = (list) => list.map((v) => JSON.stringify(v)).join(" | ");

await write("executive.ts", `${header}import type { AvatarPackData } from "../engine/types.js";\n\nexport const EXECUTIVE_PACK: AvatarPackData = ${JSON.stringify(executive)};\n`);
await write("ids.ts", `${header}export type ExecutiveAvatarId = ${union(executive.presets.map((p) => `executive/${p.id}`))};\n`);

await write("mark.ts", `${header}export const MARK_MARKUP = ${JSON.stringify(mark)};\n`);

const catalog = executive.presets.map((p) => ({ id: `executive/${p.id}`, slug: p.id, pack: "executive", name: p.name, recipe: p.recipe }));
const catalogPath = path.join(pkgDir, "catalog.json");
const next = `${JSON.stringify(catalog, null, 2)}\n`;
if ((await readFile(catalogPath, "utf8").catch(() => "")) !== next) await writeFile(catalogPath, next, "utf8");

const count = Object.values(executive.parts).reduce((n, slot) => n + Object.keys(slot).length, 0);
console.log(`Compiled executive: ${count} parts, ${executive.presets.length} presets`);
