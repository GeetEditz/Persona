import assert from "node:assert/strict";
import { test } from "node:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { SKETCH_SLUGS, buildSketchStylesheet, renderSketchSvg } from "../dist/sketch/index.js";
import SketchAvatar from "../dist/sketch/react.js";
import { SKETCH_FACES } from "../dist/generated/sketch/all.js";

test("every listed character has a picture, and the slugs are unique", () => {
  assert.equal(SKETCH_FACES.length, SKETCH_SLUGS.length);
  assert.equal(new Set(SKETCH_SLUGS).size, SKETCH_SLUGS.length);
  for (const face of SKETCH_FACES) assert.match(face.image, /^data:image\/webp;base64,/);
});

test("open eyes are redrawn so they can blink; closed eyes are left alone", () => {
  const open = SKETCH_FACES.find((f) => f.slug === "arjun");
  const closed = SKETCH_FACES.find((f) => f.slug === "rhea");
  assert.match(renderSketchSvg(open), /pa-sk-lid/);
  assert.doesNotMatch(renderSketchSvg(closed, { embedStyles: false }), /pa-sk-lid/);
});

test("titles and links are escaped, and styles can be left out for strict CSP", () => {
  const face = { slug: "x", name: "x", image: '"><script>', eyes: [] };
  const svg = renderSketchSvg(face, { title: "<b>", embedStyles: false });
  assert.doesNotMatch(svg, /<script|<b>|<style|\sstyle=/);
  assert.match(svg, /role="img"/);
});

test("the component renders on the server, and the stylesheet honours reduced motion", () => {
  const html = renderToStaticMarkup(createElement(SketchAvatar, { face: SKETCH_FACES[0], size: 96, title: "Arjun" }));
  assert.match(html, /^<svg[^>]*width="96"/);
  assert.match(html, /aria-label="Arjun"/);
  assert.match(buildSketchStylesheet(), /prefers-reduced-motion:no-preference/);
});
