// Renders what has been approved so far. Run from the repo root: npm run video:render
import { bundle } from "@remotion/bundler";
import { renderMedia, renderStill, selectComposition } from "@remotion/renderer";
import { fileURLToPath } from "node:url";

const at = (file) => fileURLToPath(new URL(file, import.meta.url));
const serveUrl = await bundle({ entryPoint: at("./src/index.ts") });
const composition = (id) => selectComposition({ serveUrl, id });

// [composition, second, file]
const stills = [
  ["ColdOpen", 0.9, "shot1-1-eyes-closed"], ["ColdOpen", 2.8, "shot1-2-looking"], ["ColdOpen", 3.68, "shot1-3-smile"],
  ["Macro", 2.0, "shot4-1-left-eye"], ["Macro", 3.15, "shot4-2-forehead"], ["Macro", 4.35, "shot4-3-right-eye"],
];
for (const [id, second, name] of stills) {
  const c = await composition(id);
  await renderStill({ composition: c, serveUrl, frame: Math.round(second * c.fps), output: at(`../out/stills/${name}.png`), scale: 1 });
  console.log(`still ${name}`);
}

await renderMedia({
  composition: await composition("Review"),
  serveUrl,
  codec: "h264",
  crf: 16,
  muted: true,
  imageFormat: "png",
  colorSpace: "bt709",
  outputLocation: at("../out/preview-shots-1-4-1080p.mp4"),
});
console.log("preview written");
