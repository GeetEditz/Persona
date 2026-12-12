import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { test } from "node:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { MARK_STATES, PersonaMark, renderMarkSvg } from "../dist/mark.js";

const art = (svg) => svg.replace(/<style[\s\S]*?<\/style>/, "");

test("the mark source is flat SVG and matches the published brand file", async () => {
  const source = await readFile(new URL("../assets/brand/persona-mark.svg", import.meta.url), "utf8");
  assert.doesNotMatch(source, /Gradient|<filter|\sstyle=|<style/i);
  assert.equal(await readFile(new URL("../../../public/brand/persona-mark.svg", import.meta.url), "utf8"), source);
});

test("themes swap the colour tokens and no placeholder survives", () => {
  assert.match(renderMarkSvg({ theme: "dark" }), /#8162F8/);
  assert.match(renderMarkSvg({ theme: "light" }), /#6F4FF0/);
  assert.doesNotMatch(renderMarkSvg({ background: true }), /__t:/);
});

test("without CSS exactly one mouth shows, matching the state", () => {
  for (const [state, shown] of [["idle", "neutral"], ["happy", "smile"], ["talking", "talk2"]]) {
    const svg = art(renderMarkSvg({ state, embedStyles: false }));
    const visible = [...svg.matchAll(/data-mouth="(\w+)">/g)].map((m) => m[1]);
    assert.deepEqual(visible, [shown]);
  }
});

test("every state renders and hostile input is ignored or escaped", () => {
  for (const state of MARK_STATES) assert.match(renderMarkSvg({ state }), new RegExp(`data-pa-state="${state}"`));
  const svg = renderMarkSvg({ state: '"><script>', motion: "x", title: "<b>", size: '"onload=' });
  assert.doesNotMatch(svg, /<script|<b>|"onload/);
});

test("the static component needs no client attributes", () => {
  const html = art(renderToStaticMarkup(createElement(PersonaMark, { size: 28 })));
  assert.match(html, /data-pa="mark"/);
  assert.doesNotMatch(html, /tabindex|data-pa-interactive|data-pa-intro/);
});
