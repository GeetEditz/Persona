# Persona: build plan

Status: **waiting for approval. No library or site code exists yet.**

Reference studied: `AdityaKodez/winkfold` at `9364bc0` (MIT). Component source read from
`components.aceternal.in/r/<slug>.json`.

## 1. What Winkfold does, and what we keep

| Winkfold | Persona |
| --- | --- |
| npm workspace: `packages/avatars` + Next.js app at the root | Same |
| `scripts/prepare-art.mjs`: compile art, `tsc`, build CSS, copy `public/art`, pack downloads | Same steps, same order, run by `predev` / `prebuild` |
| `compile-art.mjs` turns SVG sources into `src/generated/*.ts` with `__TOKEN__` colour slots | Same, but per **part** instead of per whole character |
| `engine.ts`: `hashSeed` (FNV-1a), resolve, build, serialize, one CSS builder | Same pipeline, split into several files (theirs is 822 lines) |
| `createAvatarComponent` / `createStaticAvatarComponent` factories, group factories | Same |
| Deduplicated `<style>` registry, `embedStyles`, `nonce`, `styles.css` | Same |
| `/api/avatar`, `/api/avatars`, `/api/avatars/zip`, LRU cache, ETag | Same, plus GIF |
| `scripts/verify.mjs` tests | `node:test` suites |

Differences from your brief found in the current repo:

- Winkfold now has **six** packs (Stamps and Pixels were added), not four. We ship your three.
- Winkfold characters are **whole hand-drawn SVGs**. Your brief needs composed parts, so the
  compiler and resolver are where we depart from "copy exactly".
- `/docs` is a single page there. Per-pack subpages are new.

Not copied: artwork, names, copy, branding, sponsor and payment code, garden and physics
decorations. `NOTICE` will credit Winkfold and carry its copyright line and MIT text.

## 2. File tree

```
.
├── app/
│   ├── page.tsx                     /
│   ├── library/page.tsx             /library
│   ├── create/page.tsx              /create
│   ├── docs/layout.tsx, page.tsx
│   ├── docs/{executive,studio,assistant,csp,migration,api}/page.tsx
│   ├── api/avatar/route.ts
│   ├── api/avatars/route.ts, zip/route.ts
│   └── llms.txt, llms-full.txt, sitemap, robots, manifest, opengraph
├── components/
│   ├── ui/                          Aceternal installs, unedited
│   └── *.tsx                        our site components and wrappers
├── lib/                             avatar-api, brand, share-url, gif-export, lru-cache, zip
├── packages/avatars/
│   ├── assets/{executive,studio,assistant}/<slot>/<part>.svg
│   ├── assets/presets/{executive,studio,assistant}.json
│   ├── scripts/{compile-art,build-styles}.mjs
│   ├── src/
│   │   ├── brand.ts                 THE name constant (name, element tag, CSS prefix)
│   │   ├── engine/{hash,color,resolve,compose,serialize,css,timeline,pose}.ts
│   │   ├── gif.ts                   small GIF encoder, no dependencies
│   │   ├── react/{avatar-renderer,avatar-group,static-avatar,style-registry,config,shared}
│   │   ├── index.tsx, server.tsx, core.ts, web.ts, web/register.ts
│   │   ├── executive.tsx, studio.tsx, assistant.tsx
│   │   └── generated/
│   ├── test/
│   └── catalog.json
├── scripts/{prepare-art,rename}.mjs
├── components.json
├── LICENSE, NOTICE, README.md, CHANGELOG.md, MIGRATION.md
```

`rename.mjs` exists because `package.json` names and import paths cannot read a constant.
The package is published unscoped as `persona-avatars`; npm refused the `persona` organisation name.

## 3. Library API

Exports: `.`, `/executive`, `/studio`, `/assistant`, `/server`, `/core`, `/web`,
`/web/register`, `/catalog`, `/styles.css`, `/styles/<pack>.css`.

| Prop | Type | Default |
| --- | --- | --- |
| `name` | string | `"Persona"` |
| `variant` | `all \| executive \| studio \| assistant` (boring-avatars values map to `all`) | `all` |
| `avatar` | `"executive/aarav"` or slug | none |
| `parts` | partial recipe, overrides hashed choices (new; the builder and share URLs need it) | none |
| `size` | number or CSS length | `40` |
| `colors` | array or palette name | pack default |
| `shape` / `square` | `auto \| circle \| squircle \| square` | `auto` |
| `motion` | `auto \| hover \| always \| off` | `auto` |
| `state` | `idle \| talking \| thinking \| listening \| happy` | `idle` |
| `amplitude` | 0 to 1 | none |
| `interactive` | boolean (eye tracking, hover, click and keys), as in Winkfold | `false` |
| `title`, `src`, `alt`, `imgProps`, `onImageError`, `background`, `embedStyles`, `nonce` | as Winkfold | |

- `all` means **Executive only**. Studio and Assistant are opt-in, so one team page stays one style.
- `colors` sets backdrop, ring and sometimes tie or blouse. It never recolours skin or hair.
- Palettes: `corporate, slate, warm, editorial, mono, ocean, earth`.
- `AvatarGroup` keeps Winkfold's props.
- API: `name, size (16-512), format (svg|png|gif), pack, avatar, colors, palette, shape, motion,
  state, title, background, download`.

## 4. Art layer spec

### Canvas and proportions (`viewBox="0 0 160 160"`)

| Feature | Position |
| --- | --- |
| Backdrop circle / inner ring | r 80 / r 72, centre 80,80 |
| Head, crown to chin | y 34 to 94 |
| Face width | about 48 (30% of frame) |
| Eyes | centres (70.5, 66) and (89.5, 66), about 9 × 4.6 |
| Iris / pupil / catch-light radius | 2.3 / 1.1 / 0.6 |
| Brows / nose base / mouth | y 59 / 78 / 84 |
| Neck | y 88 to 110, width 20 |
| Shoulders | from y 108, x 22 to 138 |

"Head about 30% of the frame" is read as **width**. Height comes out near 37%. A head only
30% tall makes the face about 12px high in a 40px avatar.

### Layers, back to front

1. `background` (circle, ring)
2. `hair-back`
3. `body` (blazer, lapels, shirt or blouse or turtleneck, tie, buttons, side shade)
4. `neck` (with shadow under the jaw)
5. `hair-drape` (locks or scarf falling over the shoulders)
6. `ears` (inner shade)
7. `face` (base, one-side shade, cheek tint)
8. `nose`
9. `beard`
10. `mouth-neutral`, `mouth-smile`, `mouth-talk-1..3`
11. `eyes` (white, then `iris` group: iris, pupil, catch-light; then lash line)
12. `brows`
13. `glasses` (with clipped glint)
14. `hair-front` or `headwear` (hijab, turban), with low-opacity highlight
15. `earrings`, `bindi`

This changes your order in one place: back hair goes behind the body, otherwise long hair
paints over the neck.

### Rules

- Flat fills only. No gradients or filters. `clipPath` is allowed (iris, glint, frame).
- One SVG file per part. Sources use real default colours that the compiler swaps for tokens:
  `skin, skinShade, blush, lip, hair, hairShade, iris, outfit, outfitShade, shirt, tie, accent,
  frame, bg, ring`.
- Skin ramps are tuned by hand for 8 tones (base, shade, blush, lip), not computed.
- Animation groups carry `data-part`: `bust, head, eyes, iris, brows, mouth, glint, hand`.
- The compiler **fails** on a gradient, filter, `style=` attribute, unknown colour or missing group.

### Recipe and determinism

`{ skin, face, eyes, iris, brows, nose, hair, hairColor, beard, glasses, earrings, headwear,
bindi, outfit, outfitColor, shirt, tie, background }`

- Each slot hashes separately (`hashSeed(seed + "::hair")`), so overriding one slot leaves the rest.
- A first hash picks a coherent **style family**, then slots vary inside it. This avoids
  clashing combinations (hijab over an updo, tie on a turtleneck).
- Hijab, turban and bindi are **never mixed in at random**. They appear only in curated
  presets and families, or when chosen through `parts` or the builder.
- Named presets (32 / 24 / 8) are fixed recipes. `avatar=` pins stay stable across releases.
  Adding parts later can change unpinned seeds, which the changelog will call out.

A hashed face is not derived from anything about the person, so a real employee may get a
face that looks nothing like them. `src`, `avatar` and `parts` are the remedies, and the docs
will say so for HR use.

### Pilot characters (milestone 2)

| ID | Exercises |
| --- | --- |
| `executive/aarav` | Indian man, short side part, beard, navy blazer, tie |
| `executive/mei` | East Asian woman, straight bob, glasses, turtleneck, charcoal |
| `executive/amara` | Black woman, natural hair, earrings, blouse, burgundy |
| `executive/lukas` | European man, grey hair, glasses, camel blazer, open collar |

Hijab, turban and Middle Eastern features come first in the second batch.

## 5. Motion

CSS does the core work. Every value lives in `timeline.ts`, which generates both the CSS
keyframes and the frame poses used for GIF export, so the two cannot drift.

| Effect | Implementation |
| --- | --- |
| Breathing | bust `translateY` 1.5, 4.5s |
| Blink | eye group `scaleY`, 110ms |
| Glance / smile / glint | long keyframe loops |
| Talking | `mouth-talk-1..3` stepped by opacity |
| Thinking | iris up and aside, slow brow raise |
| Listening | slight head tilt, brows up 1 |
| Hover | lift 2, brows 2.5, smile, spring easing |
| Click / Enter / Space | nod; Assistant waves |

- **Randomness without JS:** CSS cannot randomise. Blinks use a few long loops of different
  lengths with irregular gaps of 2.5 to 6.5s, offset by `data-pa-phase="0..7"` from the seed.
  It looks random and keeps static output at 0 KB JS.
- **Client script** (only with `interactive` or `amplitude`): iris follow (clamped to the eye,
  about 1.8 × 1 units), head turn up to 3°, lerp in `requestAnimationFrame`, one shared loop,
  paused by `IntersectionObserver`.
- **Strict CSP:** no `style` attributes in output. Winkfold's React renderer emits one, which a
  strict `style-src` blocks, so ours uses classes. Phase offsets are data attributes.
- `motion="auto"` switches everything off under `prefers-reduced-motion`.

## 6. Exports (API and builder)

- SVG: the composed string.
- PNG: resvg on the server, canvas in the browser.
- GIF: resvg cannot run CSS animation, so `renderAvatarFrame(options, t)` draws each frame from
  `pose.ts`. Flat colours fit a 256-colour palette well. Same encoder on server and client.
- React: a snippet with `name` or `avatar` plus `parts`.
- Share URL: compact query string of the recipe, shape, motion and state.

## 7. Site and Aceternal components

React 19, Next 16, same as Winkfold. `components.json` is set up once. These components use
React and inline styles only, so theme colours are passed as props from CSS variables. Only
`notification-stack` has a `theme` prop.

| Component | Where | Fit |
| --- | --- | --- |
| fit-title | hero headline, page titles | Good |
| running-head | under the site nav, showing the section | Good. It is not a nav bar, so the normal nav stays |
| pinned-steps | home "how it works" | Good |
| hanging-footnote | docs CSP and versioning notes | Good |
| receipt-printer | builder export summary | Good |
| notification-stack | toasts | Good with our fixed-position wrapper and auto-dismiss |
| swing-tag | pack headers in `/library`, plus "New" / "Opt-in" | Partial. A large physics tag; one per avatar card would cover art and cost performance, so cards get plain chips |
| chapter-rail | docs section progress | **Partial.** It is a right-hand rail, not a sidebar. We add our own left page nav |
| pull-tab | mobile options drawer | **Partial.** A card whose panel slides down, not a bottom sheet. Options go in tabs to keep it short |
| type-specimen | home type showcase | **Partial.** Shows one line with type guides only. Palette swatches are our own |
| aura | hero wall | **Partial.** A full-screen edge glow, not a light behind content. Wrapped as a soft halo on the wall panel, `sound={false}` (it chimes by default) |
| roll-text | nav links and buttons | **Does not fit the rotating hero line.** It only rolls on hover or focus and has no controlled prop. Proposed: our own small rotator |

## 8. Quality and tests

- Tests: hashing determinism, pool resolution, XML escaping, colour validation, CSP mode (no
  `<style>` or `style=`), one snapshot per preset, API params, GIF header and frame count,
  no gradient or filter in any output.
- `dev, build, typecheck, lint, test` all pass, plus CI as in Winkfold.
- Lighthouse 95+: pack data is split, the hero wall caps animated faces, off-screen ones pause.
- Keyboard focus rings, `role="img"` + `<title>`, dark mode.

## 9. Milestones (one commit each)

1. This plan.
2. Engine, pipeline, React and core renderers, 4 pilot characters. **Screenshots for review**
   at 320, 96, 40 and 24px, light and dark, plus a short motion recording.
3. Remaining Executive, then Studio and Assistant; server, web component, palettes.
4. Site pages.
5. `/create`.
6. Docs, tests, README.

## 10. Decisions for you (defaults apply if you only say "go")

1. **Proportions:** head 30% of frame width, about 37% of height. Default: yes.
2. **Assistant look:** human busts, or clearly synthetic characters on the same eye, brow and
   mouth rig, so a bot is not mistaken for a colleague? Default: synthetic.
3. **Rotating hero line:** our own rotator, with roll-text used on hover elsewhere. Default: yes.
4. **`variant="all"`:** Executive only. Default: yes.
