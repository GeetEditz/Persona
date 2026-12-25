import assert from "node:assert/strict";
import { test } from "node:test";
import { renderToStaticMarkup } from "react-dom/server";
import { createElement } from "react";
import MoodAvatar, { MOODS, buildMoodsStylesheet, renderMoodsSvg, resolveMood } from "../dist/moods.js";

test("there are four sets, and the ids are unique", () => {
  const count = (set) => MOODS.filter((m) => m.set === set).length;
  assert.deepEqual([count("tiles"), count("shapes"), count("critters"), count("squares")], [20, 20, 20, 21]);
  assert.equal(new Set(MOODS.map((m) => m.id)).size, MOODS.length);
});

test("the same name always gives the same mood, and every mood is reachable", () => {
  assert.equal(resolveMood({ name: "Priya Nair" }).id, resolveMood({ name: "Priya Nair" }).id);
  const seen = new Set();
  for (let i = 0; i < 3000; i++) seen.add(resolveMood({ name: `person-${i}` }).id);
  assert.equal(seen.size, MOODS.length);
});

test("a mood can be pinned by id, with or without the pack prefix", () => {
  assert.equal(resolveMood({ avatar: "moods/spark" }).id, "spark");
  assert.equal(resolveMood({ avatar: "cosmic" }).id, "cosmic");
});

test("every mood draws inside the tile and has something to animate", () => {
  for (const mood of MOODS) {
    const svg = renderMoodsSvg({ avatar: mood.id, size: 64, embedStyles: false });
    assert.match(svg, /^<svg /);
    assert.ok(svg.includes(`data-pa-mood="${mood.id}"`), mood.id);
    assert.ok(/data-part="(eye|look|orbit|spark|spin|glitch|mouth|wink|tongue|zzz|glint)"/.test(svg), `${mood.id} has no moving part`);
  }
});

test("the strict-CSP drawing has no style tag, filter, gradient or style attribute", () => {
  for (const mood of MOODS) {
    const svg = renderMoodsSvg({ avatar: mood.id, embedStyles: false });
    assert.ok(!/<style|<filter|Gradient| style=|<script|onload=/i.test(svg), mood.id);
  }
});

test("untrusted values do not reach the markup", () => {
  const svg = renderMoodsSvg({ name: `"><script>alert(1)</script>`, title: `"><img src=x onerror=alert(1)>`, avatar: `moods/"><svg onload=alert(1)>`, motion: "evil" });
  // Anything hostile must arrive as escaped text, never as a tag or an attribute.
  assert.equal((svg.match(/<svg/g) ?? []).length, 1);
  assert.ok(!/<(script|img)/i.test(svg));
  assert.ok(!/<[^>]* on\w+=/i.test(svg.replace(/aria-label="[^"]*"/g, "").replace(/<title>[^<]*<\/title>/g, "")));
  assert.match(svg, /data-pa-motion="auto"/);
});

test("the stylesheet moves things, and honours reduced motion", () => {
  const css = buildMoodsStylesheet();
  assert.match(css, /prefers-reduced-motion:no-preference/);
  assert.match(css, /@keyframes pa-md-blink/);
  assert.match(css, /@keyframes pa-hv-bounce/);
  assert.equal(buildMoodsStylesheet({ motions: [] }).includes("@keyframes"), false);
});

test("the component renders on the server with no client code", () => {
  const html = renderToStaticMarkup(createElement(MoodAvatar, { avatar: "moods/cool", size: 48, title: true }));
  assert.match(html, /<svg/);
  assert.match(html, /aria-label="Cool"/);
  assert.ok(!html.includes("use client"));
});

test("interactive moods follow the pointer through custom properties", () => {
  const css = buildMoodsStylesheet();
  assert.match(css, /translate:calc\(var\(--pa-nx,0\)\*6px\)/);
  assert.match(css, /\[data-pa-tracking\][^{]*\{animation-play-state:paused\}/);
  assert.match(css, /\[data-pa-pop\]\[data-pa-pop\]/);
  const html = renderToStaticMarkup(createElement(MoodAvatar, { avatar: "moods/cool", interactive: true }));
  assert.match(html, /data-pa-interactive/);
});
