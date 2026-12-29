import type { Metadata } from "next";
import CodeBlock from "@/components/site/code-block";
import Faq, { type Question } from "@/components/site/faq";
import SiteFooter from "@/components/site/footer";
import JsonLd from "@/components/site/json-ld";
import { GemsGallery } from "@/components/site/gems-gallery";
import { INSTALL_COMMAND, PACKAGE_NAME, SITE_URL } from "@/lib/site";
import styles from "../moods/moods.module.css";

const DESCRIPTION = "Gems is twenty animated gemstone avatars: brilliant cuts, step cuts and smooth cabochons, each lit from one side. A glint sweeps across, facets flash, and the light follows your pointer. Free for React and the web.";

export const metadata: Metadata = { title: "Gems: 20 animated gemstone avatars", description: DESCRIPTION, alternates: { canonical: "/gems" } };

const QUESTIONS: Question[] = [
  ["What is Gems?", "Gems is a set of twenty cut stones, such as ruby, emerald, opal and diamond, drawn as SVG and lit from one side. They come as brilliant cuts, step cuts and smooth cabochons, and each one has its own colour and shape."],
  ["How are they made?", "Nothing is drawn by hand. Each stone is a handful of points. The cut turns them into facets, and every facet is shaded by how it faces the light, which is why the stones look cut rather than flat."],
  ["How do they move?", "A glint sweeps across the stone, a ring of facets flashes in turn, small stars twinkle, and the stone bobs. On hover it turns, and in an interactive stone the highlight follows your pointer. Motion stops for people who prefer reduced motion."],
  ["Can I use one as a profile picture?", "Yes. Pass a name and the same name always gives the same stone, or pin one with avatar. Set tile to circle, squircle or square to put it on a tile, and palette to soft, deep or mono for another set of colours."],
  ["Does it work with a strict Content Security Policy?", "Yes. Set embedStyles to false and load the stylesheet from persona-avatars/styles/gems.css. The stone itself has no inline style."],
];

const USAGE = `import Avatar from "${PACKAGE_NAME}/gems";

<Avatar avatar="gems/ruby" />
<Avatar name="Priya Nair" />          // a stone made from a name
<Avatar avatar="gems/opal" size={64} tile="circle" interactive />`;

const URL_API = `<img src="/api/avatar?avatar=gems/emerald&tile=circle" alt="Emerald" />`;

export default function Page() {
  return (
    <>
      <main className={styles.page}>
        <div className={styles.inner}>
          <header className={styles.head}>
            <h1>Twenty stones, all lit.</h1>
            <p>Cut gemstones that catch the light and glint as it moves. Click one to copy it, download it or see the code.</p>
          </header>
          <GemsGallery />
          <section className={styles.use}>
            <h2>Use them</h2>
            <p>
              Gems comes with <code>{PACKAGE_NAME}</code> 0.5.0 and newer.
            </p>
            <CodeBlock lang="Terminal" code={INSTALL_COMMAND} />
            <CodeBlock code={USAGE} />
            <p>No React? Use an image from this site.</p>
            <CodeBlock lang="HTML" code={URL_API} />
          </section>
          <div className={styles.words}>
            <section className="section">
              <h2>Where to use them</h2>
              <p>
                Rewards and badges, a premium tier, a collection or inventory, a loyalty programme, a game, an NFT-free profile picture, or
                a friendly default for someone who has not uploaded one. Each stone is a single SVG drawn from code, so it stays sharp at
                any size and loads with the page.
              </p>
            </section>
            <Faq questions={QUESTIONS} />
          </div>
        </div>
        <JsonLd data={{ "@type": "BreadcrumbList", itemListElement: [{ "@type": "ListItem", position: 1, name: "Home", item: SITE_URL }, { "@type": "ListItem", position: 2, name: "Gems", item: `${SITE_URL}/gems` }] }} />
      </main>
      <SiteFooter />
    </>
  );
}
