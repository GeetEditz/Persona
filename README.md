<p align="center">
  <img src="docs/readme/header.svg" width="100%" alt="Persona: professional animated SVG portraits, made from a name or an ID" />
</p>

<p align="center">
  <img src="https://img.shields.io/badge/license-MIT-8162F8" alt="MIT licence" />
  <img src="https://img.shields.io/badge/runtime%20dependencies-0-8162F8" alt="No runtime dependencies" />
  <img src="https://img.shields.io/badge/TypeScript-ready-8162F8" alt="TypeScript" />
  <img src="https://img.shields.io/badge/React-18%2B-8162F8" alt="React 18+" />
  <a href="https://www.npmjs.com/package/persona-avatars"><img src="https://img.shields.io/npm/v/persona-avatars?color=8162F8" alt="persona-avatars on npm" /></a>
</p>

<p align="center">
  <a href="#quick-start">Quick start</a> ·
  <a href="#the-executive-pack">Portraits</a> ·
  <a href="#states-shapes-and-palettes">States</a> ·
  <a href="#props">Props</a> ·
  <a href="#image-api">Image API</a> ·
  <a href="#run-the-site">Run the site</a>
</p>

---

Give it a name, an email or a user ID and you get a portrait that is always the same for that input. Portraits are inline SVG: they breathe, blink, glance, follow the pointer and can talk.

| | |
| --- | --- |
| **Deterministic** | The same seed always gives the same face, on the server and in the browser |
| **Alive** | Breathing, irregular blinks, glances, eye tracking, click and keyboard reactions |
| **Respectful** | Diverse skin tones and features, hijab, turban, bindi, glasses, beards, grey hair |
| **Small and safe** | No runtime dependencies, strict CSP support, all text escaped |
| **Accessible** | Accessible names, keyboard support, reduced motion honoured |

## Quick start

```bash
npm i persona-avatars
```

```tsx
import Avatar from "persona-avatars";

export function UserAvatar() {
  return <Avatar name="Maria Mitchell" size={56} interactive />;
}
```

Pin one of the built-in portraits:

```tsx
<Avatar avatar="executive/priya" title="Priya, Finance" />
```

Without React:

```ts
import { renderAvatarSvg } from "persona-avatars/core";

const svg = renderAvatarSvg({ name: "Maria Mitchell", size: 128 });
```

Strict Content Security Policy:

```tsx
import { PersonaProvider } from "persona-avatars";
import "persona-avatars/styles.css";

<PersonaProvider embedStyles={false}>{children}</PersonaProvider>;
```

## The Executive pack

33 pinned portraits, plus endless ones composed from the same 48 parts.

<p align="center"><img src="docs/readme/pack.svg" width="100%" alt="The 33 Executive portraits" /></p>

## States, shapes and palettes

`state` drives chat and assistant interfaces. Pass `amplitude` (0 to 1) for lip sync.

<p align="center"><img src="docs/readme/states.svg" width="100%" alt="Idle, talking, thinking, listening and happy states" /></p>

<p align="center"><img src="docs/readme/shapes.svg" width="100%" alt="Circle, squircle and square shapes" /></p>

<p align="center"><img src="docs/readme/palettes.svg" width="100%" alt="The seven background palettes" /></p>

## Blips: mascots for AI agents

Eight soft blobs with idle, thinking, talking, listening, happy, working and error states.

```tsx
import Avatar from "persona-avatars/blips";

<Avatar avatar="blips/chatty" state="thinking" interactive />
<Avatar agent="research" />
```

See them at [persona.aceternal.in/blips](https://persona.aceternal.in/blips).

## Brand mark

The logo is built on the same rig: it blinks, follows the pointer, winks when clicked, and has `thinking`, `talking` and `loading` states.

<p align="center"><img src="public/brand/persona-mark.gif" width="180" alt="The Persona logo blinking, glancing and smiling" /></p>

```tsx
import { PersonaMark } from "persona-avatars/mark";

<PersonaMark size={28} interactive />
<PersonaMark size={48} state="loading" />
```

Without React, `import "persona-avatars/web"` and use `<persona-mark size="64" interactive></persona-mark>`.

## Props

| Prop | Values | Default |
| --- | --- | --- |
| `name` | any string; the seed | |
| `avatar` | `executive/<id>` | |
| `size` | number or CSS length | `40` |
| `shape` | `auto`, `circle`, `squircle`, `square` | `auto` |
| `colors` | palette name or a list of colours | |
| `background` | one colour | |
| `state` | `idle`, `talking`, `thinking`, `listening`, `happy` | `idle` |
| `motion` | `auto`, `hover`, `always`, `off` | `auto` |
| `amplitude` | `0` to `1` | |
| `interactive` | eye tracking and click reaction | `false` |
| `title` | accessible name | `false` |
| `src`, `alt` | photo, with the portrait as fallback | |

## Image API

While the site is running:

```
GET /api/avatar?name=Maria+Mitchell&size=256&format=png
GET /api/avatar?avatar=executive/priya&shape=squircle&palette=ocean&download=1
GET /api/avatars
```

`format` is `svg` or `png`. `size` is 16 to 512.

## The site

<p align="center"><img src="docs/readme/home.jpg" width="100%" alt="Home page in dark mode, with portraits piled along the bottom" /></p>
<p align="center"><img src="docs/readme/home-light.jpg" width="100%" alt="Home page in light mode" /></p>
<p align="center"><img src="docs/readme/library.jpg" width="100%" alt="Library page with filters, portraits and the shape and palette toolbar" /></p>

## Run the site

Needs Node 22.

```bash
git clone https://github.com/GeetEditz/Persona.git
cd Persona
npm install
npm run dev
```

Open http://localhost:3000, then `/library` to browse and download, or `/docs` for the full reference.

| Command | Does |
| --- | --- |
| `npm run dev` | Build the art, start the site |
| `npm test` | Engine, rendering and snapshot tests |
| `npm run typecheck` / `npm run lint` | Static checks |
| `npm run build` | Production build |
| `npm run readme-art` | Redraw the artwork in this file |
| `npm run brand-assets` | Rebuild icons, social card, GIF and MP4 (needs ffmpeg) |

```
app/                 Next.js site and image API
components/          site and UI components
packages/avatars/    the library: art, engine, React renderer, tests
```

## Roadmap

- [x] Executive pack
- [ ] Studio pack for very small sizes
- [x] Blips: mascots for AI agents
- [ ] `/create` builder with SVG, PNG, GIF and React export
- [ ] `<persona-avatar>` web component
- [x] First npm release

## Author

Made by [@GeetEditz](https://github.com/GeetEditz) · [@geetmore__ on X](https://x.com/geetmore__)

## Credits and licence

MIT. The architecture, API shape and parts of the site (including the falling-faces physics and the star button) come from [Winkfold](https://github.com/AdityaKodez/winkfold), and the theme toggle is from [beUI](https://beui.dev); see [NOTICE](NOTICE). The portrait art is original.
