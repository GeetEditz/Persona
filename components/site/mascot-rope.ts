type Point = [number, number];

export interface Rope {
  top: Point;
  bottom: Point;
  /** How far the middle hangs off the straight line. */
  slack: number;
  opacity: number;
}

const n = (v: number) => v.toFixed(1);

/** The paths of a twisted hemp rope between two points, in drawing units. */
export function ropePaths([x0, y0]: Point, [x2, y2]: Point, slack: number) {
  const x1 = (x0 + x2) / 2 - slack * 0.6;
  const y1 = (y0 + y2) / 2 + slack;
  const at = (t: number): Point => [(1 - t) ** 2 * x0 + 2 * (1 - t) * t * x1 + t * t * x2, (1 - t) ** 2 * y0 + 2 * (1 - t) * t * y1 + t * t * y2];
  const count = Math.max(2, Math.round(Math.hypot(x2 - x0, y2 - y0) / 4.2));
  let dark = "";
  let light = "";
  // The lay of the rope: short slanted strands, turn about dark and light.
  for (let i = 1; i < count; i++) {
    const t = i / count;
    const [x, y] = at(t);
    const [ax, ay] = at(t - 0.01);
    const [bx, by] = at(t + 0.01);
    const length = Math.hypot(bx - ax, by - ay) || 1;
    const [tx, ty] = [(bx - ax) / length, (by - ay) / length];
    const dx = -ty * 2.4 + tx * 1.7;
    const dy = tx * 2.4 + ty * 1.7;
    const strand = `M${n(x - dx)} ${n(y - dy)}L${n(x + dx)} ${n(y + dy)}`;
    if (i % 2) dark += strand;
    else light += strand;
  }
  // A loop knotted at the top and a frayed end at the bottom.
  const knot = `M${n(x0 - 4)} ${n(y0)}a4 3.2 0 1 0 8 0a4 3.2 0 1 0-8 0`;
  const fray = `M${n(x2)} ${n(y2)}l-4 7M${n(x2)} ${n(y2)}l0.5 8.5M${n(x2)} ${n(y2)}l4.500 6`;
  const line = `M${n(x0)} ${n(y0)}Q${n(x1)} ${n(y1)} ${n(x2)} ${n(y2)}`;
  return { line: line + knot + fray, dark, light };
}
