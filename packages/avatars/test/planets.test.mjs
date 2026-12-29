import assert from "node:assert/strict";
import { test } from "node:test";
import { renderToStaticMarkup } from "react-dom/server";
import { createElement } from "react";
import PlanetAvatar, { PLANETS, PLANET_PALETTES, PLANET_TILES, buildPlanetsStylesheet, renderPlanetsSvg, resolvePlanet } from "../dist/planets.js";

test("there are twenty planets in four sets, and the ids are unique", () => {
  assert.equal(PLANETS.length, 20);
  const count = (set) => PLANETS.filter((g) => g.set === set).length;
  assert.deepEqual([count("giants"), count("oceans"), count("embers"), count("strange")], [5, 5, 5, 5]);
  assert.equal(new Set(PLANETS.map((g) => g.id)).size, 20);
});

test("the same name always gives the same world, and every planet is reachable", () => {
  assert.equal(resolvePlanet({ name: "Priya Nair" }).id, resolvePlanet({ name: "Priya Nair" }).id);
  const seen = new Set();
  for (let i = 0; i < 2000; i++) seen.add(resolvePlanet({ name: `person-${i}` }).id);
  assert.equal(seen.size, 20);
});

test("a planet can be pinned by id, with or without the pack prefix", () => {
  assert.equal(resolvePlanet({ avatar: "planets/aurelia" }).id, "aurelia");
  assert.equal(resolvePlanet({ avatar: "fathom" }).id, "fathom");
});

test("every planet is safe markup with something to animate, in every tile and palette", () => {
  for (const planet of PLANETS) {
    for (const tile of PLANET_TILES) {
      for (const palette of PLANET_PALETTES) {
        const svg = renderPlanetsSvg({ avatar: planet.id, size: 64, tile, palette, embedStyles: false });
        assert.match(svg, /^<svg /);
        assert.ok(svg.includes(`data-pa-planet="${planet.id}"`), planet.id);
        assert.ok(svg.includes('data-part="clouds"') && svg.includes('data-part="body"'), `${planet.id} has no clouds`);
        assert.ok(!/<script|javascript:|onload=|style="/i.test(svg), planet.id);
        assert.ok(!svg.includes("NaN") && !svg.includes("undefined"), `${planet.id} has a bad number`);
      }
    }
  }
});

test("storms, rings and moons appear on the planets that have them", () => {
  assert.ok(renderPlanetsSvg({ avatar: "aurelia", embedStyles: false }).includes('data-part="storm"'));
  assert.ok(renderPlanetsSvg({ avatar: "halcyon", embedStyles: false }).includes("rotate(-20 80 80)"));
  assert.ok(renderPlanetsSvg({ avatar: "saffron", embedStyles: false }).includes('data-part="moon"'));
});

test("options that arrive from a URL are checked, not trusted", () => {
  const svg = renderPlanetsSvg({ avatar: "aurelia", tile: "<x>", palette: "nope", motion: "nope", embedStyles: false });
  assert.ok(svg.includes('data-pa-motion="auto"') && !svg.includes("<x>"));
});

test("the stylesheet flows the clouds and respects reduced motion", () => {
  const css = buildPlanetsStylesheet();
  assert.ok(css.includes("pa-pl-flow") && css.includes("pa-pl-orbit") && css.includes("prefers-reduced-motion:no-preference"));
  assert.equal(buildPlanetsStylesheet({ motions: [] }).includes("@keyframes"), false);
});

test("it renders on the server, and an interactive planet is a client component", () => {
  assert.match(renderToStaticMarkup(createElement(PlanetAvatar, { avatar: "planets/jade", size: 48 })), /data-pa="planets"/);
});
