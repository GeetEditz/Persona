import type { Metadata } from "next";
import JsonLd from "@/components/site/json-ld";
import Link from "next/link";
import { Avatar, PALETTES, type PaletteName } from "persona-avatars";
import CodeBlock from "@/components/site/code-block";
import SiteFooter from "@/components/site/footer";
import { DocsRail, DocsTitle, MarkDemo, StateDemo } from "@/components/site/docs-demos";
import { INSTALL_COMMAND, PACKAGE_NAME, SITE_URL } from "@/lib/site";
import "./docs.css";

const DESCRIPTION = "Install persona-avatars and use animated SVG avatars in React or plain HTML: props, states, lip sync, palettes, strict CSP and the image URL API.";

export const metadata: Metadata = { title: "Docs: install and use persona-avatars", description: DESCRIPTION, alternates: { canonical: "/docs" } };

const USAGE = `import Avatar from "${PACKAGE_NAME}";

export function UserAvatar() {
  return <Avatar name="Maria Mitchell" size={56} interactive />;
}`;

const BLIPS = `import Avatar from "${PACKAGE_NAME}/blips";

<Avatar agent="research" state="thinking" />
<Avatar avatar="blips/chatty" state="talking" amplitude={level} />`;

const PINNING = `<Avatar avatar="executive/aarav" title="Aarav, Finance" />
<Avatar name="user_81f3" parts={{ glasses: "round", outfit: "blazer" }} />
<Avatar name="Sam Carter" src={user.photoUrl} />`;

const MIGRATE = `// Before: import Avatar from "boring-avatars";
import Avatar from "${PACKAGE_NAME}";

<Avatar name={name} size={40} variant="beam" square={false} />`;

const CSP = `// Put a nonce on the injected <style>
<PersonaProvider nonce={nonce}>
  <App />
</PersonaProvider>

// Or ship no inline styles at all
import "${PACKAGE_NAME}/styles.css";
<PersonaProvider embedStyles={false}>`;

const CORE = `import { renderAvatarSvg, renderAvatarDataUri, resolveAvatar } from "${PACKAGE_NAME}/core";

const svg = renderAvatarSvg({ name: "Maria Mitchell", size: 128 });
const uri = renderAvatarDataUri({ name: "Maria Mitchell" });
const { recipe } = resolveAvatar({ name: "Maria Mitchell" });`;

const PROPS: [string, string, string][] = [
  ["name", "string", "Seed. The same name always gives the same portrait."],
  ["size", "number (40)", "Width and height in pixels."],
  ["avatar", "executive/<slug>", "Pin a finished portrait."],
  ["parts", "object", "Override single slots such as hair or outfit."],
  ["colors", "palette name | string[]", "Backdrop and tie colours."],
  ["background", "string", "One exact backdrop colour."],
  ["shape / square", "auto | circle | squircle | square", "square is the boring-avatars alias."],
  ["title", "boolean | string (false)", "Accessible name, shown as a tooltip."],
  ["motion", "auto | hover | always | off", "auto respects reduced motion."],
  ["state", "idle | talking | thinking | listening | happy", "What the face is doing."],
  ["amplitude", "0 to 1", "Drives the mouth for lip sync."],
  ["interactive", "boolean (false)", "Eye tracking, hover and a nod on click, Enter or Space."],
  ["src / alt", "string", "Photo first; the portrait is the fallback."],
  ["nonce / embedStyles", "string / boolean | inline", "For strict Content Security Policies."],
];

const API: [string, string][] = [
  ["name, avatar", "Seed, or a pinned portrait."],
  ["size", "16 to 512."],
  ["format", "svg (default) or png. GIF is not available yet."],
  ["colors, palette, background", "Comma-separated hex list, palette name, or one colour."],
  ["shape, motion, state, title", "Same values as the React props."],
  ["download", "1 sends the file as an attachment."],
];

const MARK = `import { PersonaMark } from "${PACKAGE_NAME}/mark";

<PersonaMark size={28} interactive />
<PersonaMark size={64} state="thinking" />
<PersonaMark size={48} state="loading" />`;

export default function DocsPage() {
  return (
    <>
    <main className="page">
      <DocsRail />
      <DocsTitle text="Docs" />
      <p className="meta"><code>{PACKAGE_NAME}</code><span>zero runtime dependencies</span><span>React 18+ optional</span></p>
      <p className="lead">
        Animated inline SVG portraits with deterministic parts, pointer eye-tracking and server rendering. Call{" "}
        <a className="link" href="/api/avatar?name=Maria+Mitchell&size=256">/api/avatar</a> directly, or see the{" "}
        <Link className="link" href="/docs/executive">Executive pack</Link>.
      </p>

      <section id="installation" className="section" data-chapter="Install">
        <h2>Installation</h2>
        <CodeBlock lang="Bash" code={INSTALL_COMMAND} />
      </section>

      <section id="usage" className="section" data-chapter="Usage">
        <h2>Usage</h2>
        <p>Pass any name, email or user ID.</p>
        <CodeBlock code={USAGE} />
        <Avatar name="Maria Mitchell" size={72} interactive />
        <h3>Pinning, overriding, photos</h3>
        <CodeBlock code={PINNING} />
      </section>

      <section id="blips" className="section" data-chapter="Blips">
        <h2>Blips for AI agents</h2>
        <p>
          Blips are mascots for chatbots and agents, imported from their own path so they add nothing unless you use them. Pick one by
          job with <code>agent</code>, pin one with <code>avatar</code>, or pass a <code>name</code>. States are idle, thinking,
          talking, listening, happy, working and error. See <Link className="link" href="/blips">all eight Blips</Link>.
        </p>
        <CodeBlock code={BLIPS} />
      </section>

      <section id="boring-avatars" className="section" data-chapter="Migrate">
        <h2>Migrating from boring-avatars</h2>
        <p>
          Swap the import and keep <code>name</code>, <code>size</code>, <code>colors</code> and <code>square</code>. Variant names
          (<code>marble</code>, <code>beam</code>, <code>pixel</code>, <code>sunset</code>, <code>ring</code>, <code>bauhaus</code>) are
          accepted and draw Executive portraits. Custom <code>colors</code> tint the backdrop and tie only.
        </p>
        <CodeBlock code={MIGRATE} />
      </section>

      <section id="props" className="section" data-chapter="Props">
        <h2>Props</h2>
        <div className="table-wrap">
          <table className="table">
            <thead><tr><th>Prop</th><th>Type</th><th>Notes</th></tr></thead>
            <tbody>{PROPS.map(([p, t, d]) => <tr key={p}><td><code>{p}</code></td><td>{t}</td><td>{d}</td></tr>)}</tbody>
          </table>
        </div>
      </section>

      <section id="palettes" className="section" data-chapter="Palettes">
        <h2>Palettes</h2>
        <p>Palettes colour the backdrop and tie. Skin and hair are never recoloured.</p>
        <ul className="palette-list">
          {(Object.keys(PALETTES) as PaletteName[]).map((key) => (
            <li key={key}>
              <Avatar name="Sofia Rossi" colors={key} size={64} />
              <span>{key}</span>
            </li>
          ))}
        </ul>
      </section>

      <section id="states" className="section" data-chapter="Motion">
        <h2>States and motion</h2>
        <p>Breathing, blinking and glances are CSS. Only eye-tracking uses a small script, and it pauses off screen.</p>
        <StateDemo />
      </section>

      <section id="csp" className="section" data-chapter="CSP">
        <h2>Content Security Policy</h2>
        <CodeBlock code={CSP} />
      </section>

      <section id="core" className="section" data-chapter="Core">
        <h2>Subpaths and core</h2>
        <p><code>/core</code> renders strings without React. <code>/executive</code>, <code>/catalog</code> and <code>/styles.css</code> are also exported.</p>
        <CodeBlock lang="TS" code={CORE} />
      </section>

      <section id="url-api" className="section" data-chapter="URL API">
        <h2>URL API</h2>
        <CodeBlock lang="HTTP" code={`GET /api/avatar?name=Maria+Mitchell&size=128&format=png\nGET /api/avatars`} />
        <div className="table-wrap">
          <table className="table">
            <thead><tr><th>Parameter</th><th>Notes</th></tr></thead>
            <tbody>{API.map(([p, d]) => <tr key={p}><td><code>{p}</code></td><td>{d}</td></tr>)}</tbody>
          </table>
        </div>
      </section>

      <section id="brand-mark" className="section" data-chapter="Mark">
        <h2>Brand mark</h2>
        <p>The logo uses the same rig as the portraits, so it can stand in for a chatbot or a spinner.</p>
        <MarkDemo />
        <CodeBlock lang="TSX" code={MARK} />
      </section>
      <JsonLd data={{ "@type": "BreadcrumbList", itemListElement: [{ "@type": "ListItem", position: 1, name: "Home", item: SITE_URL }, { "@type": "ListItem", position: 2, name: "Documentation", item: `${SITE_URL}/docs` }] }} />
    </main>
    <SiteFooter />
    </>
  );
}
