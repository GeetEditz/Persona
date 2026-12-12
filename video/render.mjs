// Renders the 1080p review preview of the whole film. Run from the repo root: npm run video:render
import { bundle } from "@remotion/bundler";
import { renderMedia, selectComposition } from "@remotion/renderer";
import { fileURLToPath } from "node:url";

const at = (file) => fileURLToPath(new URL(file, import.meta.url));
const serveUrl = await bundle({ entryPoint: at("./src/index.ts") });

let shown = -1;
await renderMedia({
  composition: await selectComposition({ serveUrl, id: "Film" }),
  serveUrl,
  codec: "h264",
  crf: 16,
  muted: true,
  imageFormat: "png",
  colorSpace: "bt709",
  outputLocation: at("../out/persona-film-preview-1080p.mp4"),
  onProgress: ({ progress }) => {
    const tenth = Math.floor(progress * 10);
    if (tenth > shown) console.log(`${(shown = tenth) * 10}%`);
  },
});
console.log("preview written");
