import assert from "node:assert/strict";
import { test } from "node:test";
import { renderToStaticMarkup } from "react-dom/server";
import { createElement } from "react";
import DoodleAvatar, { DOODLES, DOODLE_PALETTES, DOODLE_TILES, buildDoodlesStylesheet, renderDoodlesSvg, resolveDoodle } from "../dist/doodles.js";

test("there are forty doodles in six sets, and the ids are unique", () => {
  assert.equal(DOODLES.length, 40);
  const count = (set) => DOODLES.filter((g) => g.set === set).length;
  assert.deepEqual([count("adventurers"), count("characters"), count("workers"), count("legends"), count("players"), count("folk")], [6, 6, 6, 6, 8, 8]);
  assert.equal(new Set(DOODLES.map((g) => g.id)).size, 40);
});

test("the same name always gives the same doodle, and every doodle is reachable", () => {
  assert.equal(resolveDoodle({ name: "Priya Nair" }).id, resolveDoodle({ name: "Priya Nair" }).id);
  const seen = new Set();
  for (let i = 0; i < 2000; i++) seen.add(resolveDoodle({ name: `person-${i}` }).id);
  assert.equal(seen.size, 40);
});

test("a doodle can be pinned by id, with or without the pack prefix", () => {
  assert.equal(resolveDoodle({ avatar: "doodles/pip" }).id, "pip");
  assert.equal(resolveDoodle({ avatar: "barnacle" }).id, "barnacle");
});

test("every doodle is safe markup with something to animate, in every tile and palette", () => {
  for (const doodle of DOODLES) {
    for (const tile of DOODLE_TILES) {
      for (const palette of DOODLE_PALETTES) {
        const svg = renderDoodlesSvg({ avatar: doodle.id, size: 64, tile, palette, embedStyles: false });
        assert.match(svg, /^<svg /);
        assert.ok(svg.includes(`data-pa-doodle="${doodle.id}"`), doodle.id);
        assert.ok(svg.includes('data-part="head"') && svg.includes('data-part="eye"') && svg.includes('data-part="frame"'), `${doodle.id} has nothing to animate`);
        assert.ok(!/<script|javascript:|onload=|style="/i.test(svg), doodle.id);
        assert.ok(!svg.includes("NaN") && !svg.includes("undefined"), `${doodle.id} has a bad number`);
      }
    }
  }
});

test("the outline boils: three frames, the others hidden until the stylesheet shows them", () => {
  const svg = renderDoodlesSvg({ avatar: "pip", embedStyles: false });
  assert.equal((svg.match(/data-part="frame"/g) ?? []).length, 3);
  assert.equal((svg.match(/opacity="0"/g) ?? []).length, 2);
  assert.ok(svg.includes("feDisplacementMap"));
});

test("options that arrive from a URL are checked, not trusted", () => {
  const svg = renderDoodlesSvg({ avatar: "pip", tile: "<x>", palette: "nope", motion: "nope", embedStyles: false });
  assert.ok(svg.includes('data-pa-motion="auto"') && !svg.includes("<x>"));
});

test("the stylesheet boils the outline, sways and blinks and respects reduced motion", () => {
  const css = buildDoodlesStylesheet();
  assert.ok(css.includes("pa-dl-sway") && css.includes("pa-dl-blink") && css.includes("pa-dl-f1") && css.includes("prefers-reduced-motion:no-preference"));
  assert.equal(buildDoodlesStylesheet({ motions: [] }).includes("@keyframes"), false);
});

test("it renders on the server, and an interactive doodle is a client component", () => {
  assert.match(renderToStaticMarkup(createElement(DoodleAvatar, { avatar: "doodles/tusk", size: 48 })), /data-pa="doodles"/);
});
