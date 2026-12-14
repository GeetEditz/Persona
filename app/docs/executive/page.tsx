import type { Metadata } from "next";
import JsonLd from "@/components/site/json-ld";
import Link from "next/link";
import { Avatar, EXECUTIVE_PACK } from "persona-avatars";
import catalog from "persona-avatars/catalog";
import CodeBlock from "@/components/site/code-block";
import { DocsTitle } from "@/components/site/docs-demos";
import { PACKAGE_NAME, SITE_URL } from "@/lib/site";
import "../docs.css";

export const metadata: Metadata = {
  title: "Executive pack: professional SVG portraits",
  description: "Every pinned portrait and part in the Persona Executive pack: face shapes, skin tones, hair, glasses, head coverings and business outfits.",
  alternates: { canonical: "/docs/executive" },
};

export default function ExecutiveDocs() {
  return (
    <main className="page">
      <p className="meta"><Link className="link" href="/docs">Docs</Link><span>/ Executive</span></p>
      <DocsTitle text="Executive" />
      <p className="lead">The main pack: head-and-shoulders portraits in business dress.</p>
      <section className="section">
        <h2>How a portrait is put together</h2>
        <p>
          Every Executive portrait is assembled from separate slots: face shape, skin tone, hair style and colour, eyes, brows, mouth,
          outfit, and optional glasses, facial hair, earrings or head covering. When you pass a name or a user ID, it is hashed and
          each slot is chosen from that hash, so the same input gives the same person on every device and after every deploy.
        </p>
        <p>
          Some combinations are limited on purpose, so that head coverings, hair colours and skin tones go together believably. Adding
          a new part in a later release changes only about its share of existing faces, not all of them. If a face must never change,
          pin it with the avatar prop using one of the ids below.
        </p>
      </section>
      <section className="section">
        <h2>Choosing between a name and a pinned portrait</h2>
        <p>
          Use a name for real users: nobody has to choose a picture, and two people rarely match. Use a pinned portrait for fixed
          roles such as a demo team, a documentation author or a support persona, where the same face should appear whatever the label
          says. Both accept the same size, shape, state and motion props, and both can be downloaded as SVG or PNG from the library.
        </p>
      </section>
      <section className="section">
        <h2>Pinned portraits</h2>
        <div className="demo-buttons">
          {catalog.map((a) => <Avatar key={a.id} avatar={a.id} size={72} title={a.name} />)}
        </div>
        <CodeBlock code={`import { Avatar } from "${PACKAGE_NAME}/executive";\n\n<Avatar avatar="${catalog[0].id}" />`} />
      </section>
      <section className="section">
        <h2>Parts</h2>
        <p>Use these values in the <code>parts</code> prop.</p>
        <div className="table-wrap">
          <table className="table">
            <thead><tr><th>Slot</th><th>Options</th></tr></thead>
            <tbody>
              {Object.entries({ ...EXECUTIVE_PACK.parts, ...EXECUTIVE_PACK.colors })
                .filter(([slot]) => slot !== "base")
                .map(([slot, options]) => <tr key={slot}><td><code>{slot}</code></td><td>{Object.keys(options).join(", ")}</td></tr>)}
            </tbody>
          </table>
        </div>
      </section>
    <JsonLd data={{ "@type": "BreadcrumbList", itemListElement: [{ "@type": "ListItem", position: 1, name: "Home", item: SITE_URL }, { "@type": "ListItem", position: 2, name: "Executive pack", item: `${SITE_URL}/docs/executive` }] }} />
      </main>
  );
}
