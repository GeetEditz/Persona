import assert from "node:assert/strict";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { test } from "node:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import Avatar, { BLIPS, BLIP_STATES, buildBlipStylesheet, renderBlipSvg, resolveBlip } from "../dist/blips.js";

test("the same name always gives the same Blip, within a few degrees of its colour", () => {
  assert.equal(renderBlipSvg({ name: "bot-42" }), renderBlipSvg({ name: "bot-42" }));
  const seen = new Set(Array.from({ length: 200 }, (_, i) => resolveBlip({ name: `agent-${i}` }).id));
  assert.equal(seen.size, BLIPS.length);
  assert.ok(Math.abs(resolveBlip({ name: "bot-42" }).spread) <= 2);
});

test("a Blip can be pinned by id or picked by job", () => {
  assert.equal(resolveBlip({ avatar: "blips/seeker" }).id, "seeker");
  assert.equal(resolveBlip({ agent: "security" }).id, "warden");
  assert.equal(resolveBlip({ avatar: "seeker", name: "x" }).colour, "#5A9BFF");
});

test("the strict-CSP drawing has no filter, style tag or style attribute", () => {
  for (const blip of BLIPS) {
    const svg = renderBlipSvg({ avatar: blip.id, embedStyles: false, title: true });
    assert.doesNotMatch(svg, /<filter|<style|\sstyle=/);
    assert.match(svg, /stroke-width="4"/);
  }
});

test("untrusted values do not reach the markup", () => {
  const svg = renderBlipSvg({ name: '"><script>', title: "<b>", state: '"><i>', size: '"><u>' });
  assert.doesNotMatch(svg, /<script|<b>|<i>|<u>/);
});

test("the component renders on the server, and motion honours reduced motion", () => {
  const html = renderToStaticMarkup(createElement(Avatar, { avatar: "blips/chatty", state: "thinking", title: "Support bot" }));
  assert.match(html, /data-pa="blip"/);
  assert.match(html, /data-pa-state="thinking"/);
  assert.match(html, /aria-label="Support bot"/);
  assert.match(buildBlipStylesheet(), /prefers-reduced-motion:no-preference/);
});

// Art changes are expected to change these. Review the diff, then run UPDATE_SNAPSHOTS=1 npm test.
const dir = new URL("./snapshots/", import.meta.url);
for (const state of BLIP_STATES) {
  test(`snapshot blips ${state}`, async () => {
    const svg = BLIPS.map((b) => renderBlipSvg({ avatar: b.id, state, motion: "off", size: 160, embedStyles: false })).join("\n").replaceAll("><", ">\n<") + "\n";
    const file = new URL(`blips-${state}.svg`, dir);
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
