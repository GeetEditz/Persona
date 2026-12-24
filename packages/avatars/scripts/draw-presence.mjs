// Draws the Presence silhouettes: node packages/avatars/scripts/draw-presence.mjs
// Each is a smooth union of simple solids (see sdf.mjs), traced into one path. Writes src/generated/presence.ts.
import { mkdir, writeFile } from "node:fs/promises";
import { blob, box, circle, limb, merge, poly, ring, subtract, trace } from "./sdf.mjs";

const bumps = (cx, cy, radius, count, size) => Array.from({ length: count }, (_, i) => circle(cx + Math.cos((i / count) * Math.PI * 2) * radius, cy + Math.sin((i / count) * Math.PI * 2) * radius, size));
const rays = (cx, cy, from, to, count, width) => Array.from({ length: count }, (_, i) => {
  const a = (i / count) * Math.PI * 2 + 0.2;
  return limb([cx + Math.cos(a) * from, cy + Math.sin(a) * from, width], [cx + Math.cos(a) * to, cy + Math.sin(a) * to, width * 0.8]);
});

// Each character is a body plus optional parts: [layer, fill, field]. A fill is "base", "dark", "light", "ink" or a hex.
const SHAPES = {
  // A door hanger: tall, with the hole for the handle.
  focus: { body: subtract(merge(6, box(80, 90, 46, 56, 18), box(80, 36, 20, 12, 8)), circle(80, 36, 8.5)) },
  // A round head with headphones.
  flow: { body: blob(80, 84, 50, 50), parts: [["over", "ink", box(24, 92, 11, 19, 9)], ["over", "ink", box(136, 92, 11, 19, 9)]] },
  // A lightbulb with a screw cap.
  think: { body: merge(10, circle(80, 72, 50), limb([80, 108, 18], [80, 120, 15])), parts: [["over", "#B9BECC", box(80, 130, 17, 9, 6)], ["over", "#9AA0B4", box(80, 141, 9, 5, 3)]] },
  // A speech bubble.
  meeting: { body: merge(5, blob(80, 74, 60, 46, 2.2, 2.4), poly([[40, 104], [34, 138], [78, 112]], 4)) },
  // A document with a folded corner.
  review: { body: subtract(box(78, 84, 49, 60, 12), poly([[92, 10], [150, 10], [150, 68]], 0)), parts: [["over", "dark", poly([[106, 25], [126, 45], [106, 45]], 2.5)]] },
  // A rosette seal with two ribbon tails.
  approve: { body: merge(7, circle(80, 80, 49), ...bumps(80, 80, 51, 12, 12)), parts: [["under", "dark", poly([[58, 116], [44, 152], [62, 143], [72, 154], [80, 118]], 2)], ["under", "dark", poly([[102, 116], [116, 152], [98, 143], [88, 154], [80, 118]], 2)]] },
  // A rocket, nose up, on its fins.
  ship: { body: blob(80, 74, 38, 58, 1.7, 2.3), parts: [["under", "dark", limb([54, 104, 11], [32, 128, 7])], ["under", "dark", limb([106, 104, 11], [128, 126, 7])]] },
  // A rain cloud.
  stuck: { body: merge(11, circle(46, 94, 25), circle(78, 70, 33), circle(110, 80, 27), circle(130, 98, 15), box(88, 104, 56, 14, 12)) },
  // An alarm clock with two bells and two feet.
  deadline: { body: circle(80, 88, 50), parts: [["under", "dark", circle(44, 40, 15)], ["under", "dark", circle(116, 40, 15)], ["under", "dark", limb([52, 126, 7], [40, 146, 5])], ["under", "dark", limb([108, 126, 7], [120, 146, 5])]] },
  // A mug with a handle and a lighter rim.
  coffee: { body: merge(6, box(68, 90, 46, 48, 16), ring(116, 90, 19, 6.5)), parts: [["over", "light", box(68, 46, 46, 8, 6)]] },
  // A moon with a bite out of it.
  away: { body: subtract(circle(76, 84, 58), circle(121, 52, 36)) },
  // A bell with a clapper.
  oncall: { body: merge(8, blob(80, 78, 42, 48, 2.0, 3.0), box(80, 116, 58, 11, 6), circle(80, 28, 8)), parts: [["under", "dark", circle(80, 134, 10)]] },
  // A seedling in a pot.
  curious: { body: poly([[46, 90], [114, 90], [105, 140], [55, 140]], 8), parts: [["over", "#5BD08A", limb([80, 92, 4.5], [80, 58, 3.5])], ["over", "#5BD08A", limb([80, 62, 4], [52, 42, 12])], ["over", "#43B873", limb([80, 58, 4], [110, 36, 12])], ["over", "light", box(80, 92, 41, 8, 5)]] },
  // A heart.
  thanks: { body: merge(12, circle(56, 62, 32), circle(104, 62, 32), poly([[29, 72], [131, 72], [80, 140]], 8)) },
  // A puzzle piece with a knob on two sides and a notch in the third.
  unsure: { body: subtract(merge(5, box(80, 88, 46, 46, 8), circle(80, 38, 15), circle(132, 88, 15)), circle(28, 88, 14)) },
  // A sun with rays.
  done: { body: circle(80, 82, 43), parts: rays(80, 82, 50, 68, 10, 7).map((f) => ["under", "dark", f]) },
};

const META = {
  focus: ["Focused", "Heads down, please do not disturb"],
  flow: ["In flow", "Deep in the work, music on"],
  think: ["Thinking", "Working something out"],
  meeting: ["In a meeting", "On a call, back soon"],
  review: ["Reviewing", "Reading it properly"],
  approve: ["Approved", "Looks good to me"],
  ship: ["Shipped", "It is live"],
  stuck: ["Stuck", "Blocked, could use a hand"],
  deadline: ["Deadline", "Due very soon"],
  coffee: ["Coffee break", "Back in five"],
  away: ["Away", "Out for now"],
  oncall: ["On call", "Reachable right now"],
  curious: ["Curious", "Tell me more"],
  thanks: ["Thanks", "Much appreciated"],
  unsure: ["Not sure", "Needs a second look"],
  done: ["Done for today", "Signing off"],
};

const data = Object.entries(SHAPES).map(([id, { body, parts = [] }]) => ({
  id, name: META[id][0], meaning: META[id][1], path: trace(body),
  parts: parts.map(([layer, fill, field]) => ({ layer, fill, path: trace(field) })),
}));
const outDir = new URL("../src/generated/", import.meta.url);
await mkdir(outDir, { recursive: true });
await writeFile(new URL("presence.ts", outDir), `// Generated by scripts/draw-presence.mjs. Do not edit.\nexport const SILHOUETTES = ${JSON.stringify(data)} as const;\n`);
console.log(`Drew ${data.length} Presence silhouettes`);
