import { writeFile } from "node:fs/promises";
import { buildAvatarStylesheet } from "../dist/core.js";
import { buildMarkStylesheet } from "../dist/engine/css.js";
import { buildBlipStylesheet } from "../dist/engine/blips.js";
import { buildMoodsStylesheet } from "../dist/engine/moods.js";
import { buildPresenceStylesheet } from "../dist/engine/presence.js";
import { buildSketchStylesheet } from "../dist/sketch/index.js";

const css = buildAvatarStylesheet() + buildMarkStylesheet() + buildSketchStylesheet();
await writeFile(new URL("../dist/styles.css", import.meta.url), `/* Auto-generated */\n${css}\n`, "utf8");
const blips = buildAvatarStylesheet() + buildBlipStylesheet();
await writeFile(new URL("../dist/blips.css", import.meta.url), `/* Auto-generated */\n${blips}\n`, "utf8");
await writeFile(new URL("../dist/moods.css", import.meta.url), `/* Auto-generated */\n${buildMoodsStylesheet()}\n`, "utf8");
await writeFile(new URL("../dist/presence.css", import.meta.url), `/* Auto-generated */\n${buildPresenceStylesheet()}\n`, "utf8");
console.log(`Generated styles.css (${(css.length / 1024).toFixed(1)} KB)`);
