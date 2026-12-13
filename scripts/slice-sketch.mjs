// Cuts the two sticker sheets into one image per character: node scripts/slice-sketch.mjs <tiled sheet 1> <tiled sheet 2> <transparent 3x3 sheets...>
import { mkdirSync, writeFileSync } from "node:fs";
import sharp from "sharp";

const NAMES = [
  ["Arjun", "Mei", "Tomas", "Zara", "Kofi", "Rohan", "Diya", "Ishita", "Kabir", "Rhea", "Amina", "Jaspreet", "Lakshmi", "Dev", "Neha", "Aarav", "Vivaan", "Sanya", "Reyansh", "Kabir"],
  ["Raju", "Ananya", "Leo", "Nadia", "Femi", "Dev", "Ishaan", "Arjun", "Meera", "Sahil", "Kunal", "Diya", "Rohan", "Sneha", "Dadaji", "Kabir", "Tanya", "Veer", "Aryan", "Ira"],
];
/** Roughly where each column and row of tiles sits; the exact edges are found from the white of the tile. */
const COLUMNS = [164, 395, 627, 858, 1090];
const ROWS = [150, 441, 738, 1035];
const SIZE = 320;

mkdirSync("public/sketch", { recursive: true });
const seen = new Map();
const list = [];

for (const [sheet, file] of process.argv.slice(2, 4).entries()) {
  const { data, info } = await sharp(file).greyscale().raw().toBuffer({ resolveWithObject: true });
  const white = (x, y) => data[y * info.width + x] >= 251;
  for (const [index, name] of NAMES[sheet].entries()) {
    const cx = COLUMNS[index % 5];
    const cy = ROWS[Math.floor(index / 5)];
    // Flood the tile's white from just inside its top edge; its extent is the tile.
    // Off centre, clear of tall hats. Ten white pixels in a row, so grain in the background does not count.
    const sx = cx - 70;
    let start = cy - 115;
    while (![...Array(10).keys()].every((i) => white(sx, start + i))) start += 1;
    const queue = [[sx, start + 4]];
    const done = new Set();
    const box = { left: cx, right: cx, top: cy, bottom: cy };
    while (queue.length) {
      const [x, y] = queue.pop();
      const key = y * info.width + x;
      if (done.has(key) || Math.abs(x - cx) > 116 || Math.abs(y - cy) > 122 || !white(x, y)) continue;
      done.add(key);
      box.left = Math.min(box.left, x); box.right = Math.max(box.right, x);
      box.top = Math.min(box.top, y); box.bottom = Math.max(box.bottom, y);
      queue.push([x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]);
    }
    const width = box.right - box.left + 1;
    const height = box.bottom - box.top + 1;
    const count = (seen.get(name) ?? 0) + 1;
    seen.set(name, count);
    const slug = count > 1 ? `${name.toLowerCase()}-${count}` : name.toLowerCase();
    const mask = Buffer.from(`<svg width="${SIZE}" height="${SIZE}"><rect width="${SIZE}" height="${SIZE}" rx="${SIZE * 0.25}"/></svg>`);
    const tile = await sharp(file).extract({ left: box.left, top: box.top, width, height }).resize(SIZE, SIZE, { fit: "fill", kernel: "lanczos3" }).toBuffer();
    await sharp(tile).ensureAlpha().composite([{ input: mask, blend: "dest-in" }]).webp({ quality: 92 }).toFile(`public/sketch/${slug}.webp`);
    list.push({ slug, name, width, height });
  }
}

writeFileSync("lib/sketch-list.json", `${JSON.stringify(list.map(({ slug, name }) => ({ slug, name })))}\n`);
console.log(`${list.length} characters; tile sizes ${Math.min(...list.map((l) => Math.min(l.width, l.height)))}-${Math.max(...list.map((l) => Math.max(l.width, l.height)))}px`);

// Cut-outs for the homepage: the person without the tile, with a thin white edge so dark hair reads on black.
mkdirSync("public/sketch/cut", { recursive: true });
const RIM = 4;

/** Grow a mask by `steps` pixels, only into places `allow` accepts. */
function grow(mask, steps, allow = () => true) {
  let out = mask;
  for (let step = 0; step < steps; step++) {
    const next = out.slice();
    for (let y = 1; y < SIZE - 1; y++) {
      for (let x = 1; x < SIZE - 1; x++) {
        const i = y * SIZE + x;
        const near = out[i - 1] || out[i + 1] || out[i - SIZE] || out[i + SIZE] || (step % 2 && (out[i - SIZE - 1] || out[i - SIZE + 1] || out[i + SIZE - 1] || out[i + SIZE + 1]));
        if (!out[i] && near && allow(i)) next[i] = 1;
      }
    }
    out = next;
  }
  return out;
}

/** Every connected run of `open` pixels, starting from `seeds`. */
function flood(seeds, open) {
  const seen = new Uint8Array(SIZE * SIZE);
  const queue = seeds.filter(open);
  for (const i of queue) seen[i] = 1;
  while (queue.length) {
    const i = queue.pop();
    const x = i % SIZE;
    for (const j of [x > 0 ? i - 1 : -1, x < SIZE - 1 ? i + 1 : -1, i - SIZE, i + SIZE]) {
      if (j >= 0 && j < SIZE * SIZE && !seen[j] && open(j)) {
        seen[j] = 1;
        queue.push(j);
      }
    }
  }
  return seen;
}

const inset = 7;
const inside = await sharp(Buffer.from(`<svg width="${SIZE}" height="${SIZE}"><rect x="${inset}" y="${inset}" width="${SIZE - 2 * inset}" height="${SIZE - inset}" rx="${SIZE * 0.23}"/></svg>`)).ensureAlpha().raw().toBuffer();

for (const { slug } of list) {
  const { data } = await sharp(`public/sketch/${slug}.webp`).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const tile = (i) => inside[i * 4 + 3] > 127;
  const light = (i) => {
    const r = data[i * 4], g = data[i * 4 + 1], b = data[i * 4 + 2];
    return !tile(i) || (Math.min(r, g, b) >= 222 && Math.max(r, g, b) - Math.min(r, g, b) < 24);
  };
  // Stop a pixel short of any ink, so the background cannot leak through small breaks in a line.
  const roomy = (i) => light(i) && (!tile(i) || [i - 1, i + 1, i - SIZE, i + SIZE].every((j) => j < 0 || j >= SIZE * SIZE || light(j)));
  // Seeded from the top and sides only: white shirts run off the bottom edge and must stay.
  const seeds = [];
  for (let i = 0; i < SIZE * SIZE; i++) if (!tile(i) && Math.floor(i / SIZE) < SIZE * 0.72) seeds.push(i);
  const background = grow(flood(seeds, roomy), 2, light);
  const solid = new Uint8Array(SIZE * SIZE).map((_, i) => (tile(i) && !background[i] ? 1 : 0));
  // Low down, everything between the outermost ink of a row is clothing, white or not.
  for (let y = Math.round(SIZE * 0.7); y < SIZE; y++) {
    const ink = [];
    for (let x = 0; x < SIZE; x++) if (tile(y * SIZE + x) && !light(y * SIZE + x)) ink.push(x);
    for (let x = ink[0]; x <= ink.at(-1); x++) if (tile(y * SIZE + x)) solid[y * SIZE + x] = 1;
  }
  // Keep what hangs together with the body; drop specks of paper grain.
  const bottom = [];
  for (let i = 0; i < SIZE * SIZE; i++) if (solid[i] && Math.floor(i / SIZE) > SIZE * 0.7) bottom.push(i);
  const person = flood(bottom, (i) => solid[i] === 1);
  const rimmed = grow(person, RIM);
  const out = Buffer.alloc(SIZE * SIZE * 4);
  for (let i = 0; i < SIZE * SIZE; i++) {
    if (person[i]) {
      data.copy(out, i * 4, i * 4, i * 4 + 3);
      out[i * 4 + 3] = 255;
    } else if (rimmed[i]) out.fill(255, i * 4, i * 4 + 4);
  }
  await sharp(out, { raw: { width: SIZE, height: SIZE, channels: 4 } }).webp({ quality: 92, alphaQuality: 100 }).toFile(`public/sketch/cut/${slug}.webp`);
}
console.log("cut-outs written");

// Sheets that arrive already cut out: nine stickers on transparency, read left to right, top to bottom.
const EXTRA = [["Nikhil", "Kavya", "Harish", "Pooja", "Imran", "Shanta", "Vikram", "Farah", "Anika"],
  ["Tara", "Sameer", "Nisha", "Radha", "Manav", "Elsa", "Joseph", "Zoya", "Noah"],
  ["Kiran", "Aditya", "Priya", "Bashir", "Yash", "Maya", "Rahul", "Simran", "Owen"],
];
for (const [sheet, file] of process.argv.slice(4).entries()) {
  const { data, info } = await sharp(file).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const { width: w, height: h } = info;
  const solid = new Uint8Array(w * h).map((_, i) => (data[i * 4 + 3] > 200 ? 1 : 0));
  // Thin the mask first, so speckle noise in the gaps comes apart from the stickers.
  const core = new Uint8Array(w * h);
  const R = 5;
  for (let y = R; y < h - R; y++) {
    for (let x = R; x < w - R; x++) {
      let whole = 1;
      for (let dy = -R; dy <= R && whole; dy++) for (let dx = -R; dx <= R; dx++) if (!solid[(y + dy) * w + x + dx]) { whole = 0; break; }
      core[y * w + x] = whole;
    }
  }
  const label = new Int32Array(w * h);
  const parts = [];
  for (let start = 0; start < w * h; start++) {
    if (!core[start] || label[start]) continue;
    const id = parts.length + 1;
    const pixels = [start];
    label[start] = id;
    for (let n = 0; n < pixels.length; n++) {
      const i = pixels[n];
      for (const j of [i % w ? i - 1 : -1, i % w < w - 1 ? i + 1 : -1, i - w, i + w]) {
        if (j >= 0 && j < w * h && core[j] && !label[j]) { label[j] = id; pixels.push(j); }
      }
    }
    parts.push({ id, pixels });
  }
  const stickers = parts.sort((a, b) => b.pixels.length - a.pixels.length).slice(0, 9).map((part) => {
    // Grow the core back out to the sticker's true edge.
    const keep = new Set(part.pixels);
    let edge = part.pixels;
    for (let step = 0; step < R + 1; step++) {
      const next = [];
      for (const i of edge) for (const j of [i - 1, i + 1, i - w, i + w]) if (solid[j] && !keep.has(j)) { keep.add(j); next.push(j); }
      edge = next;
    }
    const box = { left: w, right: 0, top: h, bottom: 0 };
    for (const i of keep) {
      box.left = Math.min(box.left, i % w); box.right = Math.max(box.right, i % w);
      box.top = Math.min(box.top, Math.floor(i / w)); box.bottom = Math.max(box.bottom, Math.floor(i / w));
    }
    return { keep, box };
  });
  stickers.sort((a, b) => Math.floor(a.box.top / (h / 3.4)) - Math.floor(b.box.top / (h / 3.4)) || a.box.left - b.box.left);

  for (const [index, { keep, box }] of stickers.entries()) {
    const name = EXTRA[sheet][index];
    const slug = name.toLowerCase();
    const width = box.right - box.left + 1;
    const height = box.bottom - box.top + 1;
    const side = Math.max(width, height);
    const out = Buffer.alloc(side * side * 4);
    for (const i of keep) {
      // Centred, and standing on the bottom edge like the others.
      const at = ((Math.floor(i / w) - box.top + side - height) * side + (i % w) - box.left + Math.floor((side - width) / 2)) * 4;
      data.copy(out, at, i * 4, i * 4 + 4);
    }
    const sticker = await sharp(out, { raw: { width: side, height: side, channels: 4 } }).resize(SIZE, SIZE, { kernel: "lanczos3" }).png().toBuffer();
    await sharp(sticker).webp({ quality: 92, alphaQuality: 100 }).toFile(`public/sketch/cut/${slug}.webp`);
    // The library keeps a tile behind each one, to match the first two sheets.
    const tile = Buffer.from(`<svg width="${SIZE}" height="${SIZE}"><rect width="${SIZE}" height="${SIZE}" rx="${SIZE * 0.25}" fill="#fdfdfc"/></svg>`);
    const person = await sharp(sticker).resize(Math.round(SIZE * 0.94)).png().toBuffer();
    await sharp(tile).composite([{ input: person, gravity: "south" }]).webp({ quality: 92 }).toFile(`public/sketch/${slug}.webp`);
    list.push({ slug, name });
  }
}
writeFileSync("lib/sketch-list.json", `${JSON.stringify(list.map(({ slug, name }) => ({ slug, name })))}\n`);
console.log(`${list.length} characters in all`);
