import type { Metadata } from "next";
import Link from "next/link";
import { Avatar, EXECUTIVE_PACK } from "@persona/avatars";
import catalog from "@persona/avatars/catalog";
import CodeBlock from "@/components/site/code-block";
import { DocsTitle } from "@/components/site/docs-demos";
import { PACKAGE_NAME } from "@/lib/site";
import "../docs.css";

export const metadata: Metadata = { title: "Executive pack", description: "Parts and pinned portraits in the Executive pack." };

export default function ExecutiveDocs() {
  return (
    <main className="page">
      <p className="meta"><Link className="link" href="/docs">Docs</Link><span>/ Executive</span></p>
      <DocsTitle text="Executive" />
      <p className="lead">The main pack: head-and-shoulders portraits in business dress.</p>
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
    </main>
  );
}
