import { writeFile } from "node:fs/promises";
import { buildAvatarStylesheet } from "../dist/core.js";

const css = buildAvatarStylesheet();
await writeFile(new URL("../dist/styles.css", import.meta.url), `/* Auto-generated */\n${css}\n`, "utf8");
console.log(`Generated styles.css (${(css.length / 1024).toFixed(1)} KB)`);
