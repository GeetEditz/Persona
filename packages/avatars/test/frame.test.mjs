import assert from "node:assert/strict";
import test from "node:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { blinkAt, renderAvatarFrame } from "../dist/core.js";
import { Avatar } from "../dist/index.js";
import { PersonaMark } from "../dist/mark.js";

const options = { name: "Priya Nair", size: 100 };

test("the same time and controls always give the same frame", () => {
  assert.equal(renderAvatarFrame({ ...options, time: 3.21 }), renderAvatarFrame({ ...options, time: 3.21 }));
  assert.notEqual(renderAvatarFrame({ ...options, time: 0 }), renderAvatarFrame({ ...options, time: 2 }));
});

test("frames carry no stylesheet hooks, so CSS cannot fight the pose", () => {
  const svg = renderAvatarFrame({ ...options, time: 1 });
  assert.ok(!svg.includes("<style") && !/\sdata-pa(-state|-motion)?="/.test(svg));
});

test("lookAt, blink and smile land in the markup", () => {
  const svg = renderAvatarFrame({ ...options, lookAt: { x: 1, y: -1 }, blink: 1, smile: 0.5 });
  assert.match(svg, /data-part="iris" transform="translate\(1\.5 -0\.35\)"/);
  assert.match(svg, /data-part="eyes" opacity="0" transform="[^"]*scale\(1 0\.08\)/);
  assert.match(svg, /data-part="closed" opacity="1"/);
  assert.match(svg, /data-part="mouth-hover" opacity="0"/);
});

test("scheduled blinks happen and end", () => {
  const closed = Array.from({ length: 12000 }, (_, i) => blinkAt(i / 1000, 0)).filter((v) => v > 0).length;
  assert.ok(closed > 100 && closed < 600, String(closed));
});

test("components only change when a control is given", () => {
  const plain = renderToStaticMarkup(createElement(Avatar, { name: "Priya Nair" }));
  assert.ok(plain.includes("<style") && plain.includes('data-pa-motion="auto"'));
  const posed = renderToStaticMarkup(createElement(Avatar, { name: "Priya Nair", time: 0, blink: 1 }));
  assert.ok(posed.includes("data-pa-frame") && !posed.includes("<style"));
  const mark = renderToStaticMarkup(createElement(PersonaMark, { time: 0.4, intro: true }));
  assert.ok(mark.includes('data-part="intro" transform=') && !mark.includes("<style"));
});

test("frames limit upward gaze, hold the catch-light and reshape a part smile", () => {
  const eyes = (y) => renderAvatarFrame({ avatar: "samira", lookAt: { x: 1, y } });
  assert.match(eyes(-1), /data-part="iris" transform="translate\(1\.5 -0\.35\)"/);
  assert.match(eyes(1), /data-part="iris" transform="translate\(1\.5 0\.6\)"/);
  assert.match(eyes(1), /data-part="catch" transform="translate\(-1\.05 -0\.42\)"/);

  const half = renderAvatarFrame({ avatar: "samira", time: 0, smile: 0.6 });
  assert.match(half, /data-part="mouth-rest" opacity="1"/);
  assert.match(half, /data-part="mouth-hover" opacity="0"/);
  const rest = (svg) => svg.match(/<g data-mouth="neutral">[\s\S]*?<\/g>/)[0];
  assert.notEqual(rest(half), rest(renderAvatarFrame({ avatar: "samira", time: 0, smile: 0 })));
});
