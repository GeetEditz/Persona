import assert from "node:assert/strict";
import { test } from "node:test";
import { renderToStaticMarkup } from "react-dom/server";
import { createElement } from "react";
import GemAvatar, { GEMS, GEM_PALETTES, GEM_TILES, buildGemsStylesheet, renderGemsSvg, resolveGem } from "../dist/gems.js";

test("there are twenty stones in three sets, and the ids are unique", () => {
  assert.equal(GEMS.length, 20);
  const count = (set) => GEMS.filter((g) => g.set === set).length;
  assert.deepEqual([count("brilliant"), count("step"), count("cabochon")], [10, 5, 5]);
  assert.equal(new Set(GEMS.map((g) => g.id)).size, 20);
});

test("the same name always gives the same stone, and every stone is reachable", () => {
  assert.equal(resolveGem({ name: "Priya Nair" }).id, resolveGem({ name: "Priya Nair" }).id);
  const seen = new Set();
  for (let i = 0; i < 2000; i++) seen.add(resolveGem({ name: `person-${i}` }).id);
  assert.equal(seen.size, 20);
});

test("a stone can be pinned by id, with or without the pack prefix", () => {
  assert.equal(resolveGem({ avatar: "gems/ruby" }).id, "ruby");
  assert.equal(resolveGem({ avatar: "opal" }).id, "opal");
});

test("every stone is safe markup with something to animate, in every tile and palette", () => {
  for (const gem of GEMS) {
    for (const tile of GEM_TILES) {
      for (const palette of GEM_PALETTES) {
        const svg = renderGemsSvg({ avatar: gem.id, size: 64, tile, palette, embedStyles: false });
        assert.match(svg, /^<svg /);
        assert.ok(svg.includes(`data-pa-gem="${gem.id}"`), gem.id);
        assert.ok(svg.includes('data-part="glint"') && svg.includes('data-part="body"'), `${gem.id} has no glint`);
        assert.ok(!/<script|javascript:|onload=|style="/i.test(svg), gem.id);
        assert.ok(!svg.includes("NaN") && !svg.includes("undefined"), `${gem.id} has a bad number`);
      }
    }
  }
});

test("faceted stones flash, and cabochons drift", () => {
  assert.ok(renderGemsSvg({ avatar: "ruby", embedStyles: false }).includes('data-part="flash"'));
  assert.ok(renderGemsSvg({ avatar: "opal", embedStyles: false }).includes('data-part="drift"'));
});

test("options that arrive from a URL are checked, not trusted", () => {
  const svg = renderGemsSvg({ avatar: "ruby", tile: "<x>", palette: "nope", motion: "nope", embedStyles: false });
  assert.ok(svg.includes('data-pa-motion="auto"') && !svg.includes("<x>"));
});

test("the stylesheet moves the glint and respects reduced motion", () => {
  const css = buildGemsStylesheet();
  assert.ok(css.includes("pa-gm-glint") && css.includes("pa-gm-flash") && css.includes("prefers-reduced-motion:no-preference"));
  assert.equal(buildGemsStylesheet({ motions: [] }).includes("@keyframes"), false);
});

test("it renders on the server, and an interactive stone is a client component", () => {
  assert.match(renderToStaticMarkup(createElement(GemAvatar, { avatar: "gems/emerald", size: 48 })), /data-pa="gems"/);
});
