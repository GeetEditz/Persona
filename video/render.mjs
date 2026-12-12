// Renders every deliverable into out/. Run from the repo root: npm run video:render
// One or more names render only those: npm run video:render -- poster 1080p
import { bundle } from "@remotion/bundler";
import { renderMedia, renderStill, selectComposition } from "@remotion/renderer";
import { fileURLToPath } from "node:url";

const at = (file) => fileURLToPath(new URL(file, import.meta.url));
const only = process.argv.slice(2);
const wanted = (name) => !only.length || only.includes(name);
const serveUrl = await bundle({ entryPoint: at("./src/index.ts") });
const composition = (id) => selectComposition({ serveUrl, id });

// muted: true leaves the file with no audio stream at all.
const h264 = { codec: "h264", muted: true, imageFormat: "png", colorSpace: "bt709" };
const videos = [
  ["1080p", "Film", "persona-film-1080p.mp4", { ...h264, crf: 17 }],
  ["square", "FilmSquare", "persona-film-square.mp4", { ...h264, crf: 17 }],
  ["vertical", "FilmVertical", "persona-film-vertical.mp4", { ...h264, crf: 17 }],
  ["loop", "HeroLoop", "hero-loop.mp4", { ...h264, crf: 22 }],
  ["loop", "HeroLoop", "hero-loop.webm", { codec: "vp9", muted: true, imageFormat: "png", colorSpace: "bt709", crf: 32 }],
  // Last, because it is by far the slowest: the same layouts drawn at twice the size.
  ["4k", "Film", "persona-film-4k.mp4", { ...h264, scale: 2, videoBitrate: "40M" }],
];

if (wanted("poster")) {
  const end = await composition("EndCard");
  await renderStill({ composition: end, serveUrl, frame: Math.round(4.5 * end.fps), output: at("../out/poster.png") });
  console.log("poster.png");
}
for (const [name, id, file, options] of videos) {
  if (!wanted(name)) continue;
  const started = Date.now();
  await renderMedia({ ...options, composition: await composition(id), serveUrl, outputLocation: at(`../out/${file}`) });
  console.log(`${file} in ${Math.round((Date.now() - started) / 1000)}s`);
}
