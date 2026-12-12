import assert from "node:assert/strict";
import { test } from "node:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import Avatar, { PersonaProvider } from "../dist/index.js";

const render = (props) => renderToStaticMarkup(createElement(Avatar, props));

test("server rendering carries data attributes and an accessible name", () => {
  const html = render({ name: "Ada", title: true, state: "talking", amplitude: 0.9 });
  assert.match(html, /data-pa="executive"/);
  assert.match(html, /data-pa-state="talking"/);
  assert.match(html, /data-pa-mouth="3"/);
  assert.match(html, /role="img"/);
  assert.match(html, /<title>Ada<\/title>/);
});

test("provider strict mode renders without any inline style", () => {
  const html = renderToStaticMarkup(createElement(PersonaProvider, { embedStyles: false }, createElement(Avatar, { name: "Ada", interactive: true })));
  assert.doesNotMatch(html, /<style|\sstyle=/);
  assert.match(html, /tabindex="0"/);
});

test("src renders a photo", () => {
  const html = render({ src: "/me.jpg", name: "Ada", shape: "squircle" });
  assert.match(html, /^(<link[^>]*>)?<img /);
  assert.match(html, /data-pa-shape="squircle"/);
  assert.doesNotMatch(html, /\sstyle=/);
});
