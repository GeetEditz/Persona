import assert from "node:assert/strict";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { test } from "node:test";
import { EXECUTIVE_PACK, renderAvatarSvg } from "../dist/core.js";

// Art changes are expected to change these. Review the diff, then run UPDATE_SNAPSHOTS=1 npm test.
const dir = new URL("./snapshots/", import.meta.url);

for (const preset of EXECUTIVE_PACK.presets) {
  test(`snapshot executive/${preset.id}`, async () => {
    const svg = renderAvatarSvg({ avatar: preset.id, size: 160, embedStyles: false }).replaceAll("><", ">\n<") + "\n";
    const file = new URL(`executive-${preset.id}.svg`, dir);
    const saved = await readFile(file, "utf8").catch(() => null);
    if (saved === null || process.env.UPDATE_SNAPSHOTS) {
      assert.ok(!process.env.CI, "snapshot missing in CI");
      await mkdir(dir, { recursive: true });
      await writeFile(file, svg, "utf8");
      return;
    }
    assert.equal(svg, saved);
  });
}
