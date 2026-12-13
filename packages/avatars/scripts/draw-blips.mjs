// Draws the Blips: node packages/avatars/scripts/draw-blips.mjs
// Each silhouette is a smooth union of simple solids, traced into one path, so no join has a crease.
// Writes src/generated/blips.ts.
import { mkdir, writeFile } from "node:fs/promises";


// ── Solids, as signed distances (negative inside) ───────────────────────────
/** A squircle-like blob; `top` and `bottom` set how square each half is (2 is an ellipse). */
const blob = (cx, cy, a, b, top = 2.15, bottom = 2.5) => (x, y) => {
  const n = y < cy ? top : bottom;
  return (Math.pow(Math.pow(Math.abs(x - cx) / a, n) + Math.pow(Math.abs(y - cy) / b, n), 1 / n) - 1) * Math.min(a, b);
};
/** A capsule that may taper from radius r1 to r2. */
const limb = ([x1, y1, r1], [x2, y2, r2]) => (x, y) => {
  const dx = x2 - x1, dy = y2 - y1;
  const t = Math.max(0, Math.min(1, ((x - x1) * dx + (y - y1) * dy) / (dx * dx + dy * dy)));
  return Math.hypot(x - x1 - dx * t, y - y1 - dy * t) - (r1 + (r2 - r1) * t);
};
const ring = (cx, cy, radius, half) => (x, y) => Math.abs(Math.hypot(x - cx, y - cy) - radius) - half;
/** A polygon grown by `round`, which rounds every corner. */
const poly = (points, round) => (x, y) => {
  let best = Infinity;
  let inside = false;
  for (let i = 0, j = points.length - 1; i < points.length; j = i++) {
    const [xi, yi] = points[i], [xj, yj] = points[j];
    const ex = xj - xi, ey = yj - yi;
    const t = Math.max(0, Math.min(1, ((x - xi) * ex + (y - yi) * ey) / (ex * ex + ey * ey)));
    best = Math.min(best, Math.hypot(x - xi - ex * t, y - yi - ey * t));
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) inside = !inside;
  }
  return (inside ? -best : best) - round;
};
/** Union with a fillet of about `k` units where the two meet. */
const merge = (k, first, ...rest) => rest.reduce((a, b) => (x, y) => {
  const p = a(x, y), q = b(x, y);
  const h = Math.max(0, Math.min(1, 0.5 + (0.5 * (q - p)) / k));
  return q + (p - q) * h - k * h * (1 - h);
}, first);

// ── Tracing: marching squares, then a smooth curve through evenly spaced points ──
function trace(field) {
  const step = 0.5;
  const n = 160 / step;
  const value = [];
  for (let j = 0; j <= n; j++) for (let i = 0; i <= n; i++) value.push(field(i * step, j * step));
  const at = (i, j) => value[j * (n + 1) + i];
  const cross = (i1, j1, i2, j2) => {
    const a = at(i1, j1), b = at(i2, j2), t = a / (a - b);
    return { key: `${i1},${j1},${i2},${j2}`, x: (i1 + (i2 - i1) * t) * step, y: (j1 + (j2 - j1) * t) * step };
  };
  const links = new Map();
  const link = (p, q) => {
    for (const [a, b] of [[p, q], [q, p]]) {
      if (!links.has(a.key)) links.set(a.key, { point: a, next: [] });
      links.get(a.key).next.push(b.key);
    }
  };
  for (let j = 0; j < n; j++) {
    for (let i = 0; i < n; i++) {
      const edges = [[i, j, i + 1, j], [i + 1, j, i + 1, j + 1], [i, j + 1, i + 1, j + 1], [i, j, i, j + 1]];
      const hits = edges.filter(([a, b, c, d]) => at(a, b) < 0 !== at(c, d) < 0).map((e) => cross(...e));
      for (let k = 0; k + 1 < hits.length; k += 2) link(hits[k], hits[k + 1]);
    }
  }
  const seen = new Set();
  const loops = [];
  for (const start of links.keys()) {
    if (seen.has(start)) continue;
    const loop = [];
    for (let key = start; key && !seen.has(key); key = links.get(key).next.find((k) => !seen.has(k))) {
      seen.add(key);
      loop.push(links.get(key).point);
    }
    if (loop.length > 20) loops.push(loop);
  }
  return loops.map(curve).join("");
}

function curve(loop) {
  const lengths = loop.map((p, i) => Math.hypot(loop[(i + 1) % loop.length].x - p.x, loop[(i + 1) % loop.length].y - p.y));
  const total = lengths.reduce((a, b) => a + b, 0);
  const count = Math.max(12, Math.round(total / 7));
  const points = [];
  let i = 0, before = 0;
  for (let k = 0; k < count; k++) {
    const target = (k / count) * total;
    while (before + lengths[i] < target) before += lengths[i++];
    const t = (target - before) / (lengths[i] || 1), a = loop[i], b = loop[(i + 1) % loop.length];
    points.push([a.x + (b.x - a.x) * t, a.y + (b.y - a.y) * t]);
  }
  const get = (k) => points[(k + count) % count];
  const f = (v) => +v.toFixed(1);
  let d = `M${f(points[0][0])} ${f(points[0][1])}`;
  for (let k = 0; k < count; k++) {
    const [p0, p1, p2, p3] = [get(k - 1), get(k), get(k + 1), get(k + 2)];
    d += `C${f(p1[0] + (p2[0] - p0[0]) / 6)} ${f(p1[1] + (p2[1] - p0[1]) / 6)} ${f(p2[0] - (p3[0] - p1[0]) / 6)} ${f(p2[1] - (p3[1] - p1[1]) / 6)} ${f(p2[0])} ${f(p2[1])}`;
  }
  return `${d}Z`;
}

// ── The eight ───────────────────────────────────────────────────────────────
const star = (cx, cy, outer, inner, turn) => Array.from({ length: 10 }, (_, i) => {
  const angle = ((i * 36 - 90 + turn) * Math.PI) / 180;
  const r = i % 2 ? inner : outer;
  return [cx + Math.cos(angle) * r, cy + Math.sin(angle) * r * 0.96];
});

const BLIPS = [
  { slug: "chatty", colour: "#FF6F59", rim: "#FFD9C8", eyes: [82, 95],
    field: merge(7, blob(82, 87, 57, 49), limb([52, 119, 16], [25, 137, 5.5])) },
  { slug: "seeker", colour: "#5A9BFF", rim: "#D5E6FF", eyes: [75, 93],
    field: merge(6, blob(75, 86, 55, 51), limb([109, 117, 10], [133, 139, 11.5])) },
  { slug: "coder", colour: "#3FE08F", rim: "#D3FBE4", eyes: [80, 97],
    field: merge(7, blob(80, 92, 53, 47), limb([36, 90, 16], [23, 90, 12]), limb([124, 90, 16], [137, 90, 12])) },
  { slug: "scribe", colour: "#FFCB45", rim: "#FFF0C4", eyes: [79, 105],
    field: merge(17, blob(79, 98, 56, 43), limb([86, 70, 24], [103, 34, 8.5])) },
  { slug: "tally", colour: "#C66BFF", rim: "#EFD6FF", eyes: [78, 108],
    field: merge(7, blob(80, 110, 59, 32, 2.3, 2.6), limb([43, 100, 17], [43, 79, 16]), limb([78, 100, 18], [78, 60, 17]), limb([113, 102, 18], [113, 43, 17])) },
  { slug: "warden", colour: "#2CD3C6", rim: "#CFF8F3", eyes: [80, 90],
    field: merge(9, blob(80, 82, 55, 46, 2.15, 2), poly([[56, 60], [80, 56], [104, 60], [104, 90], [80, 126], [56, 90]], 17)) },
  { slug: "tempo", colour: "#FF6FA8", rim: "#FFD6E5", eyes: [80, 103],
    field: merge(4, blob(80, 95, 57, 46), ring(80, 42, 11, 5.6)) },
  { slug: "spark", colour: "#FF9F3A", rim: "#FFE2C2", eyes: [79, 96],
    field: merge(11, poly(star(80, 90, 49, 34, 6), 15), blob(80, 93, 41, 39)) },
];

// Written as data: the engine builds the SVG around each outline.
const AGENTS = { chatty: "chat", seeker: "research", coder: "coding", scribe: "writing", tally: "data", warden: "security", tempo: "scheduler", spark: "ideas" };
const data = BLIPS.map(({ slug, colour, rim, eyes, field }) => ({ id: slug, name: slug[0].toUpperCase() + slug.slice(1), agent: AGENTS[slug], colour, rim, eyes, path: trace(field) }));
const outDir = new URL("../src/generated/", import.meta.url);
await mkdir(outDir, { recursive: true });
await writeFile(new URL("blips.ts", outDir), `// Generated by scripts/draw-blips.mjs. Do not edit.\nexport const BLIPS = ${JSON.stringify(data)} as const;\n`);
console.log(`Drew ${data.length} Blips`);
