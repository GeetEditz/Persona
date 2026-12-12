// Contact sheets of the pilot avatars, rendered by headless Chrome (static, motion off).
import { execFileSync } from "node:child_process";
import { existsSync } from "node:fs";
import { mkdir, mkdtemp, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import catalog from "../packages/avatars/catalog.json" with { type: "json" };
import { renderAvatarSvg } from "../packages/avatars/dist/core.js";

const root = fileURLToPath(new URL("..", import.meta.url));
const out = path.join(root, "docs", "screenshots");
const chrome = [
  process.env.CHROME_PATH,
  "C:/Program Files/Google/Chrome/Application/chrome.exe",
  "/usr/bin/google-chrome",
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
].find((candidate) => candidate && existsSync(candidate));
if (!chrome) throw new Error("Chrome not found. Set CHROME_PATH.");

await mkdir(out, { recursive: true });
const work = await mkdtemp(path.join(tmpdir(), "pilots-"));
const SIZES = [320, 96, 40, 24];

for (const theme of ["light", "dark"]) {
  const [page, ink] = theme === "light" ? ["#ffffff", "#1a1c20"] : ["#111317", "#e7e9ee"];
  const rows = SIZES.map((size) =>
    `<section><h2>${size}px</h2><div>${catalog.map((a) => `<figure>${renderAvatarSvg({ avatar: a.id, size, motion: "off", embedStyles: false })}${size >= 96 ? `<figcaption>${a.id}</figcaption>` : ""}</figure>`).join("")}</div></section>`,
  ).join("");
  const html = `<!doctype html><meta charset="utf-8"><style>body{margin:0;padding:28px;background:${page};color:${ink};font:13px system-ui}h2{font-size:13px;opacity:.65;margin:0 0 10px}section{margin-bottom:24px}div{display:flex;gap:24px;align-items:flex-end}figure{margin:0;text-align:center}figcaption{margin-top:6px}</style>${rows}`;
  const file = path.join(work, `${theme}.html`);
  await writeFile(file, html, "utf8");
  const target = path.join(out, `pilots-${theme}.png`);
  execFileSync(chrome, ["--headless=new", "--disable-gpu", "--hide-scrollbars", "--window-size=1408,780", `--screenshot=${target}`, pathToFileURL(file).href], { stdio: "ignore" });
  console.log(`Wrote ${path.relative(root, target)}`);
}
