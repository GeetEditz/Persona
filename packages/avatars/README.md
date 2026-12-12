# Persona avatars

Professional animated SVG portraits, made from a name or an ID. No runtime dependencies; React 18+ is optional.

```bash
npm i @persona/avatars
```

```tsx
import Avatar from "@persona/avatars";

<Avatar name="Maria Mitchell" size={56} interactive />;
```

Without React:

```ts
import { renderAvatarSvg } from "@persona/avatars/core";

const svg = renderAvatarSvg({ name: "Maria Mitchell", size: 128 });
```

Full documentation: https://github.com/GeetEditz/Persona

MIT. See NOTICE for credits.
