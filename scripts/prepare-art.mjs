// Compile art -> TypeScript -> dist + CSS, then mirror raw art into public/art.
// Zip downloads are added with the /library page.
import { execFileSync } from "node:child_process";
import { cp, mkdir } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("..", import.meta.url));
const pkg = path.join(root, "packages", "avatars");
const run = (args) => execFileSync(process.execPath, args, { cwd: pkg, stdio: "inherit" });

run([path.join(pkg, "scripts", "compile-art.mjs")]);
run([path.join(pkg, "scripts", "compile-sketch.mjs")]);
run([path.join(pkg, "scripts", "draw-blips.mjs")]);
run([path.join(pkg, "scripts", "draw-presence.mjs")]);
run([path.join(root, "node_modules", "typescript", "bin", "tsc"), "-p", path.join(pkg, "tsconfig.json")]);
run([path.join(pkg, "scripts", "build-styles.mjs")]);

const output = path.join(root, "public", "art");
await mkdir(output, { recursive: true });
await cp(path.join(pkg, "assets"), output, { recursive: true });
