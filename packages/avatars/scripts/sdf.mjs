// Shared by the drawing scripts: solids as signed distances, a smooth union, and a tracer that turns a
// field into one smooth SVG path (marching squares, then a curve through evenly spaced points).
// ── Solids, as signed distances (negative inside) ───────────────────────────
/** A squircle-like blob; `top` and `bottom` set how square each half is (2 is an ellipse). */
export const blob = (cx, cy, a, b, top = 2.15, bottom = 2.5) => (x, y) => {
  const n = y < cy ? top : bottom;
  return (Math.pow(Math.pow(Math.abs(x - cx) / a, n) + Math.pow(Math.abs(y - cy) / b, n), 1 / n) - 1) * Math.min(a, b);
};
/** A capsule that may taper from radius r1 to r2. */
export const limb = ([x1, y1, r1], [x2, y2, r2]) => (x, y) => {
  const dx = x2 - x1, dy = y2 - y1;
  const t = Math.max(0, Math.min(1, ((x - x1) * dx + (y - y1) * dy) / (dx * dx + dy * dy)));
  return Math.hypot(x - x1 - dx * t, y - y1 - dy * t) - (r1 + (r2 - r1) * t);
};
export const ring = (cx, cy, radius, half) => (x, y) => Math.abs(Math.hypot(x - cx, y - cy) - radius) - half;
/** A polygon grown by `round`, which rounds every corner. */
export const poly = (points, round) => (x, y) => {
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
export const merge = (k, first, ...rest) => rest.reduce((a, b) => (x, y) => {
  const p = a(x, y), q = b(x, y);
  const h = Math.max(0, Math.min(1, 0.5 + (0.5 * (q - p)) / k));
  return q + (p - q) * h - k * h * (1 - h);
}, first);

// ── Tracing: marching squares, then a smooth curve through evenly spaced points ──
export function trace(field) {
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


/** A circle. */
export const circle = (cx, cy, r) => (x, y) => Math.hypot(x - cx, y - cy) - r;
/** A rectangle with rounded corners. */
export const box = (cx, cy, halfW, halfH, r) => (x, y) => {
  const qx = Math.abs(x - cx) - halfW + r, qy = Math.abs(y - cy) - halfH + r;
  return Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - r;
};
/** `a` with `b` cut out of it. */
export const subtract = (a, b) => (x, y) => Math.max(a(x, y), -b(x, y));
