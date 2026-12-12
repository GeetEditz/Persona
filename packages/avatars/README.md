# Persona avatars

Professional animated SVG portraits, made from a name or an ID. The same input always gives the same face, on the server and in the browser.

- **Alive:** breathing, irregular blinks, glances, eye tracking, click and keyboard reactions
- **Diverse:** many skin tones and features, hijab, turban, bindi, glasses, beards, grey hair
- **Small and safe:** no runtime dependencies, strict CSP support, all text escaped
- **Accessible:** accessible names, keyboard support, reduced motion honoured

```bash
npm i persona-avatars
```

## React

React 18 or newer.

```tsx
import Avatar from "persona-avatars";

<Avatar name="Maria Mitchell" size={56} interactive />;
<Avatar avatar="executive/priya" title="Priya, Finance" />;
```

## Without React

```ts
import { renderAvatarSvg } from "persona-avatars/core";

const svg = renderAvatarSvg({ name: "Maria Mitchell", size: 128 });
```

## Props

| Prop | Values | Default |
| --- | --- | --- |
| `name` | any string; the seed | |
| `avatar` | `executive/<id>`, one of 32 pinned portraits | |
| `size` | number or CSS length | `40` |
| `shape` | `auto`, `circle`, `squircle`, `square` | `auto` |
| `colors` | palette name or a list of colours | |
| `background` | one colour | |
| `state` | `idle`, `talking`, `thinking`, `listening`, `happy` | `idle` |
| `motion` | `auto`, `hover`, `always`, `off` | `auto` |
| `amplitude` | `0` to `1`, for lip sync | |
| `interactive` | eye tracking and click reaction | `false` |
| `title` | accessible name | `false` |
| `src`, `alt` | photo, with the portrait as fallback | |

## Strict Content Security Policy

Load the stylesheet yourself and turn off the inline styles:

```tsx
import { PersonaProvider } from "persona-avatars";
import "persona-avatars/styles.css";

<PersonaProvider embedStyles={false}>{children}</PersonaProvider>;
```

## The animated mark

The Persona logo uses the same rig and can stand in for a chatbot or a spinner.

```tsx
import { PersonaMark } from "persona-avatars/mark";

<PersonaMark size={28} interactive />;
<PersonaMark size={48} state="loading" />;
```

Without React:

```html
<script type="module">
  import "persona-avatars/web";
</script>
<persona-mark size="64" interactive></persona-mark>
```

## Links

Source and documentation: https://github.com/GeetEditz/Persona

MIT. The architecture and API shape come from [Winkfold](https://github.com/AdityaKodez/winkfold); see NOTICE. The portrait art is original.
