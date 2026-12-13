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
| `avatar` | `executive/<id>`, one of 33 pinned portraits | |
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

## Blips: mascots for AI agents

Eight soft blobs for chatbots, copilots and agents, opt-in from their own path.

```tsx
import Avatar from "persona-avatars/blips";

<Avatar avatar="blips/chatty" state="thinking" interactive />;
<Avatar agent="research" />;          // by job
<Avatar name="bot-42" />;             // made from a name
<Avatar avatar="blips/chatty" state="talking" amplitude={level} />; // lip sync, 0 to 1
```

| Blip | `agent` | Colour |
| --- | --- | --- |
| Chatty | `chat` | `#FF6F59` |
| Seeker | `research` | `#5A9BFF` |
| Coder | `coding` | `#3FE08F` |
| Scribe | `writing` | `#FFCB45` |
| Tally | `data` | `#C66BFF` |
| Warden | `security` | `#2CD3C6` |
| Tempo | `scheduler` | `#FF6FA8` |
| Spark | `ideas` | `#FF9F3A` |

`state` is `idle`, `thinking`, `talking`, `listening`, `happy`, `working` or `error`. Without `interactive`
or `onClick` a Blip is plain SVG and CSS. Without React, use `renderBlipSvg` from
`persona-avatars/blips/core`, or `import "persona-avatars/blips/web"` and write
`<persona-blip avatar="blips/chatty"></persona-blip>`. For strict Content Security Policies pass
`embedStyles={false}` and load `persona-avatars/styles/blips.css`; the soft edge becomes a flat rim.

## Hand-drawn characters

67 sticker-style people that breathe, blink and follow the pointer. Import only the ones you use; each
carries its own picture (about 30 KB).

```tsx
import SketchAvatar from "persona-avatars/sketch/react";
import arjun from "persona-avatars/sketch/faces/arjun";

<SketchAvatar face={arjun} size={96} title={arjun.name} interactive />;
```

Without React, `renderSketchSvg(arjun, { size: 96 })` from `persona-avatars/sketch` returns the SVG.
`SKETCH_SLUGS` in the same place lists every character, and `persona-avatars/sketch/faces` loads all of
them at once (about 2 MB). Characters drawn with closed eyes breathe and turn but do not blink. Add `tile`
for a light rounded background.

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

MIT. The architecture and API shape come from [Winkfold](https://github.com/AdityaKodez/winkfold); see NOTICE. The portrait art is original. The hand-drawn characters were generated with an AI image tool.
