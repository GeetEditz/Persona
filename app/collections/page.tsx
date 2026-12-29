import type { Metadata } from "next";
import Link from "next/link";
import CollectionPreview from "@/components/site/collection-preview";
import SiteFooter from "@/components/site/footer";
import JsonLd from "@/components/site/json-ld";
import { COLLECTION_GROUPS, TOOLS, sampleUrl } from "@/lib/collections";
import { SITE_URL } from "@/lib/site";
import styles from "./collections.module.css";

const DESCRIPTION = "Every Persona avatar collection in one place: portraits, crayon characters, AI agent mascots, moods, jellies, gems, flowers and planets. All animated SVG, free for React and the web.";

export const metadata: Metadata = { title: "Collections: every animated avatar set", description: DESCRIPTION, alternates: { canonical: "/collections" } };

export default function CollectionsPage() {
  return (
    <>
      <main className={styles.page}>
        <div className={styles.inner}>
          <header className={styles.head}>
            <h1>Every collection.</h1>
            <p>Nine animated sets, one package. Pick the one that fits your product, or mix them.</p>
          </header>
          {COLLECTION_GROUPS.map((group) => (
            <section key={group.title} className={styles.group} aria-labelledby={`g-${group.title}`}>
              <h2 id={`g-${group.title}`}>{group.title}</h2>
              <p>{group.note}</p>
              <div className={styles.grid}>
                {group.items.map((item) => (
                  <Link key={item.href} href={item.href} className={styles.card}>
                    <div className={styles.art} aria-hidden>
                      <div className={styles.one}><CollectionPreview preview={item.preview} size={108} /></div>
                      <div className={styles.four}>
                        {item.samples.map((sample, i) => (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img key={sample} src={sampleUrl(item, sample)} alt="" width={64} height={64} loading="lazy" style={{ transitionDelay: `${i * 45}ms` }} />
                        ))}
                      </div>
                    </div>
                    <div className={styles.row}><b>{item.name}</b><span>{item.count}</span></div>
                    <p className={styles.blurb}>{item.blurb}</p>
                  </Link>
                ))}
              </div>
            </section>
          ))}
          <section className={styles.group} aria-labelledby="g-tools">
            <h2 id="g-tools">Tools</h2>
            <p>Make your own, or wire it into your app.</p>
            <div className={styles.tools}>
              {TOOLS.map((tool) => (
                <Link key={tool.href} href={tool.href} className={styles.tool}><b>{tool.name}</b><span>{tool.blurb}</span></Link>
              ))}
            </div>
          </section>
        </div>
      </main>
      <SiteFooter />
      <JsonLd data={{ "@type": "BreadcrumbList", itemListElement: [{ "@type": "ListItem", position: 1, name: "Home", item: SITE_URL }, { "@type": "ListItem", position: 2, name: "Collections", item: `${SITE_URL}/collections` }] }} />
    </>
  );
}
