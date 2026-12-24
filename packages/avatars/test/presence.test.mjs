import assert from "node:assert/strict";
import { test } from "node:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import Avatar, { PRESENCE, buildPresenceStylesheet, renderPresenceSvg, resolvePresence } from "../dist/presence.js";

test("the same name always gives the same face, and every face is reachable", () => {
  assert.equal(renderPresenceSvg({ name: "Priya Nair" }), renderPresenceSvg({ name: "Priya Nair" }));
  const seen = new Set(Array.from({ length: 400 }, (_, i) => resolvePresence({ name: `person-${i}` }).id));
  assert.equal(seen.size, PRESENCE.length);
});

test("a face can be pinned by id, with or without the pack prefix", () => {
  assert.equal(resolvePresence({ avatar: "presence/focus" }).id, "focus");
  assert.equal(resolvePresence({ avatar: "away" }).id, "away");
});

test("the status badge is cut out of the disc, and can be turned off", () => {
  assert.match(renderPresenceSvg({ avatar: "focus", embedStyles: false }), /data-part="badge"[\s\S]*<mask|<mask[\s\S]*data-part="badge"/);
  assert.doesNotMatch(renderPresenceSvg({ avatar: "focus", badge: false, embedStyles: false }), /data-part="badge"|<mask/);
});

test("the strict-CSP drawing has no style tag, filter or style attribute", () => {
  for (const face of PRESENCE) {
    const svg = renderPresenceSvg({ avatar: face.id, embedStyles: false, title: true });
    assert.doesNotMatch(svg, /<filter|<style|\sstyle=/);
  }
});

test("untrusted values do not reach the markup", () => {
  const svg = renderPresenceSvg({ name: '"><script>', title: "<b>", size: '"><u>', avatar: '"><i>' });
  assert.doesNotMatch(svg, /<script|<b>|<u>|<i>/);
});

test("the component renders on the server with no client code, and honours reduced motion", () => {
  const html = renderToStaticMarkup(createElement(Avatar, { avatar: "presence/ship", title: "Shipped" }));
  assert.match(html, /data-pa="presence"/);
  assert.match(html, /aria-label="Shipped"/);
  assert.match(buildPresenceStylesheet(), /prefers-reduced-motion:no-preference/);
});
