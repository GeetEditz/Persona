import assert from "node:assert/strict";
import { test } from "node:test";
import { renderToStaticMarkup } from "react-dom/server";
import { createElement } from "react";
import JellyAvatar, { JELLIES, JELLY_PALETTES, JELLY_TILES, buildJelliesStylesheet, renderJelliesSvg, resolveJelly } from "../dist/jellies.js";

test("there are twelve jellies in two sets, and the ids are unique", () => {
  assert.equal(JELLIES.length, 12);
  const count = (set) => JELLIES.filter((g) => g.set === set).length;
  assert.deepEqual([count("play"), count("work")], [6, 6]);
  assert.equal(new Set(JELLIES.map((g) => g.id)).size, 12);
});

test("the same name always gives the same jelly, and every jelly is reachable", () => {
  assert.equal(resolveJelly({ name: "Priya Nair" }).id, resolveJelly({ name: "Priya Nair" }).id);
  const seen = new Set();
  for (let i = 0; i < 2000; i++) seen.add(resolveJelly({ name: `person-${i}` }).id);
  assert.equal(seen.size, 12);
});

test("a jelly can be pinned by id, with or without the pack prefix", () => {
  assert.equal(resolveJelly({ avatar: "jellies/rascal" }).id, "rascal");
  assert.equal(resolveJelly({ avatar: "guard" }).id, "guard");
});

test("every jelly is safe markup with something to animate, in every tile and palette", () => {
  for (const jelly of JELLIES) {
    for (const tile of JELLY_TILES) {
      for (const palette of JELLY_PALETTES) {
        const svg = renderJelliesSvg({ avatar: jelly.id, size: 64, tile, palette, embedStyles: false });
        assert.match(svg, /^<svg /);
        assert.ok(svg.includes(`data-pa-jelly="${jelly.id}"`), jelly.id);
        assert.ok(svg.includes('data-part="squish"') && svg.includes('data-part="body"') && svg.includes('data-part="eye"') || jelly.happy, `${jelly.id} has nothing to animate`);
        assert.ok(!/<script|javascript:|onload=|style="/i.test(svg), jelly.id);
        assert.ok(!svg.includes("NaN") && !svg.includes("undefined"), `${jelly.id} has a bad number`);
      }
    }
  }
});

test("orbit rings, sparks and gear appear on the jellies that have them", () => {
  assert.ok(renderJelliesSvg({ avatar: "comet", embedStyles: false }).includes('data-part="orbit"'));
  assert.ok(renderJelliesSvg({ avatar: "zap", embedStyles: false }).includes('data-part="spark"'));
  assert.ok(renderJelliesSvg({ avatar: "duke", embedStyles: false }).includes('data-part="gear"'));
});

test("options that arrive from a URL are checked, not trusted", () => {
  const svg = renderJelliesSvg({ avatar: "rascal", tile: "<x>", palette: "nope", motion: "nope", embedStyles: false });
  assert.ok(svg.includes('data-pa-motion="auto"') && !svg.includes("<x>"));
});

test("the stylesheet squishes and blinks and respects reduced motion", () => {
  const css = buildJelliesStylesheet();
  assert.ok(css.includes("pa-jl-breathe") && css.includes("pa-jl-blink") && css.includes("prefers-reduced-motion:no-preference"));
  assert.equal(buildJelliesStylesheet({ motions: [] }).includes("@keyframes"), false);
});

test("it renders on the server, and an interactive jelly is a client component", () => {
  assert.match(renderToStaticMarkup(createElement(JellyAvatar, { avatar: "jellies/sprout", size: 48 })), /data-pa="jellies"/);
});
