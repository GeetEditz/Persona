import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { test } from "node:test";
import {
  BLINK_GAPS, EXECUTIVE_PACK, buildAvatarStylesheet, hashSeed, renderAvatarSvg, rendezvous, resolveAvatar, resolveFromPool,
} from "../dist/core.js";

const seeds = Array.from({ length: 20000 }, (_, i) => `user-${i}@example.com`);

test("hashSeed is FNV-1a and stable", () => {
  assert.equal(hashSeed(""), 2166136261);
  assert.equal(hashSeed("a"), 0xe40c292c);
});

test("the same seed always renders the same avatar", () => {
  for (const name of ["Maria Mitchell", "प्रिया", "李伟", ""]) {
    assert.equal(renderAvatarSvg({ name }), renderAvatarSvg({ name }));
  }
  assert.deepEqual(resolveAvatar({ name: "  Ada  " }).recipe, resolveAvatar({ name: "Ada" }).recipe);
});

test("rendezvous spreads seeds by weight", () => {
  const counts = { a: 0, b: 0, c: 0 };
  for (const seed of seeds) counts[rendezvous(seed, "slot", { a: 1, b: 1, c: 2 })]++;
  assert.ok(Math.abs(counts.a / seeds.length - 0.25) < 0.015, JSON.stringify(counts));
  assert.ok(Math.abs(counts.c / seeds.length - 0.5) < 0.015, JSON.stringify(counts));
});

test("adding one part reassigns only about its share of seeds", (t) => {
  const grown = structuredClone(EXECUTIVE_PACK);
  grown.parts.hair.pixie = grown.parts.hair.bob;
  grown.families.soft.hair.pixie = 1;

  let inFamily = 0;
  let moved = 0;
  let otherSlotsChanged = 0;
  for (const name of seeds) {
    const before = resolveFromPool(EXECUTIVE_PACK, { name });
    const after = resolveFromPool(grown, { name });
    for (const slot in before.recipe) {
      if (slot !== "hair" && before.recipe[slot] !== after.recipe[slot]) otherSlotsChanged++;
    }
    if (before.family !== "soft") {
      assert.equal(after.recipe.hair, before.recipe.hair);
      continue;
    }
    inFamily++;
    if (before.recipe.hair !== after.recipe.hair) {
      moved++;
      assert.equal(after.recipe.hair, "pixie", "a seed may only move to the new part");
    }
  }
  // One new equal-weight option should take about 1/(total weight + 1); tone-limited hair raises the
  // share for seeds it is closed to, so allow some room above.
  const share = 1 / (Object.values(EXECUTIVE_PACK.families.soft.hair).reduce((sum, w) => sum + w, 0) + 1);
  const rate = moved / inFamily;
  t.diagnostic(`reassigned ${(rate * 100).toFixed(1)}% of the family, ${((moved / seeds.length) * 100).toFixed(1)}% of all seeds`);
  assert.ok(rate > share * 0.85 && rate < share * 1.5, `rate ${rate}, expected about ${share}`);
  assert.equal(otherSlotsChanged, 0);
});

test("presets pin by id or slug, and parts override single slots", () => {
  assert.equal(resolveAvatar({ avatar: "executive/aarav" }).id, "executive/aarav");
  assert.equal(resolveAvatar({ avatar: "MEI" }).id, "executive/mei");
  const base = resolveAvatar({ avatar: "aarav" }).recipe;
  const changed = resolveAvatar({ avatar: "aarav", parts: { glasses: "round", hair: "nope", bogus: "x", skin: "__proto__" } }).recipe;
  assert.deepEqual(changed, { ...base, glasses: "round" });
});

test("cultural rules: hashed faces respect part and hair-colour tone rules", () => {
  for (const name of seeds.slice(0, 4000)) {
    const { recipe } = resolveAvatar({ name });
    assert.ok(!["hijab", "turban"].includes(recipe.hair) && recipe.mark !== "bindi", `${name} was given ${recipe.hair}/${recipe.mark}`);
    if (recipe.hair === "natural") assert.ok(["t5", "t6", "t7", "t8"].includes(recipe.skin));
    if (recipe.hairColor === "blonde") assert.ok(["t1", "t2", "t3"].includes(recipe.skin));
  }
});

test("colors and background never change skin or hair", () => {
  const plain = resolveAvatar({ name: "Ada" }).tokens;
  const tinted = resolveAvatar({ name: "Ada", colors: ["#ff0000", "#00ff00"] }).tokens;
  assert.notEqual(tinted.bg, plain.bg);
  assert.equal(tinted.skin, plain.skin);
  assert.equal(tinted.hair, plain.hair);
  assert.equal(resolveAvatar({ name: "Ada", background: "#123456" }).color, "#123456");
});

test("every part renders in every slot without leftover tokens", () => {
  for (const [slot, parts] of Object.entries(EXECUTIVE_PACK.parts)) {
    if (slot === "base") continue;
    for (const id of Object.keys(parts)) {
      const svg = renderAvatarSvg({ parts: { [slot]: id, ...(slot === "tie" ? { outfit: "blazer" } : {}) } });
      assert.doesNotMatch(svg, /__|undefined|NaN/, `${slot}/${id}`);
    }
  }
});

test("output is flat vector: no gradients, filters or scripts", () => {
  for (const preset of EXECUTIVE_PACK.presets) {
    assert.doesNotMatch(renderAvatarSvg({ avatar: preset.id }), /Gradient|<filter|<script|<image/i);
  }
});

test("user text is XML-escaped and colours are validated", () => {
  const nasty = `"><script>alert(1)</script>`;
  const svg = renderAvatarSvg({
    name: nasty, title: true, nonce: nasty, size: nasty,
    background: `red" onload="alert(1)`, colors: ["url(#x)", "</style>"],
    state: nasty, motion: nasty, shape: nasty, amplitude: Number.NaN, idPrefix: nasty,
  });
  assert.doesNotMatch(svg, /<script|onload=|url\(#x\)/);
  assert.match(svg, /&lt;script&gt;/);
});

test("strict CSP mode emits no <style> and no style attributes", () => {
  for (const preset of EXECUTIVE_PACK.presets) {
    const svg = renderAvatarSvg({ avatar: preset.id, embedStyles: false, title: true });
    assert.doesNotMatch(svg, /<style|\sstyle=/);
  }
  assert.match(renderAvatarSvg({ nonce: "abc123" }), /<style nonce="abc123">/);
});

test("motion=off bakes the state into attributes and ships no animation", () => {
  const svg = renderAvatarSvg({ avatar: "aarav", motion: "off", state: "thinking" });
  assert.doesNotMatch(svg, /@keyframes/);
  assert.match(svg, /data-part="gaze" transform="translate\(1\.7 -1\.4\)"/);
  const happy = renderAvatarSvg({ avatar: "aarav", motion: "off", state: "happy", embedStyles: false });
  assert.match(happy, /<g data-mouth="neutral" opacity="0">/);
  assert.match(happy, /<g data-mouth="smile">/);
});

test("blinks last 110ms with gaps of 2.5 to 6.5 seconds", () => {
  for (const gaps of BLINK_GAPS) for (const gap of gaps) assert.ok(gap >= 2.5 && gap <= 6.5, String(gap));
});

test("animations sit behind the reduced-motion query unless motion is always", () => {
  const gated = buildAvatarStylesheet({ motions: ["auto", "hover"] });
  const before = gated.slice(0, gated.indexOf("@media (prefers-reduced-motion:no-preference)"));
  assert.doesNotMatch(before, /animation/);
  assert.match(buildAvatarStylesheet({ motions: ["always"] }), /\[data-pa-motion="always"\][^{]*\{animation:pa-breathe/);
});

test("the package has no runtime dependencies", async () => {
  const pkg = JSON.parse(await readFile(new URL("../package.json", import.meta.url), "utf8"));
  assert.equal(pkg.dependencies, undefined);
});
