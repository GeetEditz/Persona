// One or two frames from each shot, for checking layout quickly: node stills.mjs [Id ...]
import { bundle } from "@remotion/bundler";
import { renderStill, selectComposition } from "@remotion/renderer";
import { fileURLToPath } from "node:url";

const at = (file) => fileURLToPath(new URL(file, import.meta.url));
const serveUrl = await bundle({ entryPoint: at("./src/index.ts") });
const shots = { ColdOpen: [3.8], EveryName: [3.8], Assemble: [2.7, 5.2], Macro: [2], Expressions: [4.8], Team: [2.6, 5.2], Product: [2.9, 4.4], Code: [4.4], EndCard: [4] };
const only = process.argv.slice(2);
for (const [id, seconds] of Object.entries(shots)) {
  if (only.length && !only.includes(id)) continue;
  const composition = await selectComposition({ serveUrl, id });
  for (const second of seconds) {
    await renderStill({ composition, serveUrl, frame: Math.round(second * composition.fps), output: at(`../out/stills/${id}-${second}.png`) });
    console.log(`${id} ${second}`);
  }
}
