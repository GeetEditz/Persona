<p align="center"><img src="docs/brand/persona-logo.svg" width="96" alt="Persona logo" /></p>

<h1 align="center">Persona</h1>

<p align="center">Professional animated SVG portraits, made from a name or an ID.</p>

<p align="center"><img src="docs/screenshots/executive-pack.png" alt="The 32 portraits of the Executive pack" /></p>

> Pre-release: `@persona/avatars` is not published to npm yet.

## Run it locally

Needs Node 22.

```bash
git clone https://github.com/GeetEditz/Persona.git
cd Persona
npm install
npm run dev
```

Open http://localhost:3000 for the site, `/library` to browse and download, and `/docs` for the full reference.

## Usage

```tsx
import Avatar from "@persona/avatars";

<Avatar name="Maria Mitchell" size={56} interactive />
<Avatar avatar="executive/priya" title="Priya, Finance" />
```

The same name always gives the same portrait. Without React:

```ts
import { renderAvatarSvg } from "@persona/avatars/core";

const svg = renderAvatarSvg({ name: "Maria Mitchell", size: 128 });
```

Over HTTP, while the site is running:

```
GET /api/avatar?name=Maria+Mitchell&size=256&format=png
GET /api/avatars
```

## What is in it

- 32 pinned Executive portraits, and endless ones composed from the same parts
- Breathing, blinking, glances and pointer eye-tracking; reduced motion is respected
- States: idle, talking, thinking, listening, happy, plus amplitude lip sync
- Seven palettes, four shapes, photo fallback, strict CSP support
- No runtime dependencies; React 18+ is an optional peer

## Not built yet

Studio and Assistant packs, the `/create` builder, GIF export and the web component.

## Scripts

| Command | Does |
| --- | --- |
| `npm run dev` | Build the art, start the site |
| `npm test` | Engine, rendering and snapshot tests |
| `npm run typecheck` / `npm run lint` | Static checks |
| `npm run build` | Production build |

## Credits and licence

MIT. The architecture, API shape and parts of the site (including the falling-faces physics) come from [Winkfold](https://github.com/AdityaKodez/winkfold); see [NOTICE](NOTICE). The portrait art is original.
