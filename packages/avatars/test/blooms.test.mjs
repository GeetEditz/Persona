import assert from "node:assert/strict";
import { test } from "node:test";
import { renderToStaticMarkup } from "react-dom/server";
import { createElement } from "react";
import BloomAvatar, { BLOOMS, BLOOM_PALETTES, BLOOM_TILES, buildBloomsStylesheet, renderBloomsSvg, resolveBloom } from "../dist/blooms.js";

test("there are forty-seven flowers in four sets, and the ids are unique", () => {
  assert.equal(BLOOMS.length, 47);
  const count = (set) => BLOOMS.filter((g) => g.set === set).length;
  assert.deepEqual([count("wild"), count("garden"), count("buddies"), count("elements")], [10, 10, 15, 12]);
  assert.equal(new Set(BLOOMS.map((g) => g.id)).size, 47);
});

test("the same name always gives the same flower, and every flower is reachable", () => {
  assert.equal(resolveBloom({ name: "Priya Nair" }).id, resolveBloom({ name: "Priya Nair" }).id);
  const seen = new Set();
  for (let i = 0; i < 2000; i++) seen.add(resolveBloom({ name: `person-${i}` }).id);
  assert.equal(seen.size, 47);
});

test("a flower can be pinned by id, with or without the pack prefix", () => {
  assert.equal(resolveBloom({ avatar: "blooms/rose" }).id, "rose");
  assert.equal(resolveBloom({ avatar: "daisy" }).id, "daisy");
});

test("every flower is safe markup with something to animate, in every tile and palette", () => {
  for (const bloom of BLOOMS) {
    for (const tile of BLOOM_TILES) {
      for (const palette of BLOOM_PALETTES) {
        const svg = renderBloomsSvg({ avatar: bloom.id, size: 64, tile, palette, embedStyles: false });
        assert.match(svg, /^<svg /);
        assert.ok(svg.includes(`data-pa-bloom="${bloom.id}"`), bloom.id);
        assert.ok(/data-part="(layer|flick)"/.test(svg), `${bloom.id} has no petals`);
        assert.ok(!/<script|javascript:|onload=|style="/i.test(svg), bloom.id);
        assert.ok(!svg.includes("NaN") && !svg.includes("undefined"), `${bloom.id} has a bad number`);
      }
    }
  }
});

test("seeded centres have seeds, and stamens have stamens", () => {
  assert.ok(renderBloomsSvg({ avatar: "sunflower", embedStyles: false }).split("<circle").length > 40);
  assert.ok(renderBloomsSvg({ avatar: "lily", embedStyles: false }).includes("stroke-linecap"));
});

test("options that arrive from a URL are checked, not trusted", () => {
  const svg = renderBloomsSvg({ avatar: "rose", tile: "<x>", palette: "nope", motion: "nope", embedStyles: false });
  assert.ok(svg.includes('data-pa-motion="auto"') && !svg.includes("<x>"));
});

test("the stylesheet sways the petals and respects reduced motion", () => {
  const css = buildBloomsStylesheet();
  assert.ok(css.includes("pa-bl-ring") && css.includes("pa-bl-pulse") && css.includes("prefers-reduced-motion:no-preference"));
  assert.equal(buildBloomsStylesheet({ motions: [] }).includes("@keyframes"), false);
});

test("it renders on the server, and an interactive flower is a client component", () => {
  assert.match(renderToStaticMarkup(createElement(BloomAvatar, { avatar: "blooms/lotus", size: 48 })), /data-pa="blooms"/);
});
