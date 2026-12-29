import type { Metadata } from "next";
import CodeBlock from "@/components/site/code-block";
import Faq, { type Question } from "@/components/site/faq";
import SiteFooter from "@/components/site/footer";
import JsonLd from "@/components/site/json-ld";
import { JelliesGallery } from "@/components/site/jellies-gallery";
import { INSTALL_COMMAND, PACKAGE_NAME, SITE_URL } from "@/lib/site";
import styles from "../moods/moods.module.css";

const DESCRIPTION = "Jellies is twelve glossy, glowing little blobs, each with a cap, a crown, a shield or a bulb. They squish as they breathe, blink, look toward your pointer and jump when you hover. Free for React and the web.";

export const metadata: Metadata = { title: "Jellies: 12 animated jelly avatars", description: DESCRIPTION, alternates: { canonical: "/jellies" } };

const QUESTIONS: Question[] = [
  ["What is Jellies?", "Jellies is a set of twelve glossy little blobs with pill-shaped eyes. Each wears or holds something: a backwards cap, a sprout, a crown, cat ears, a ring of moons, a shield, a light bulb, a calendar, a magnifying glass or headphones."],
  ["How are they made?", "Each jelly is one soft shape with a two-colour gradient, a bright rim, a gloss and a glow. The accessories are drawn separately, so they can bob on their own. Everything is SVG drawn from code, with no images to load."],
  ["How do they move?", "They breathe with a gentle squish, blink, and the accessory bobs while sparks twinkle. On hover a jelly jumps, and in an interactive jelly the eyes follow your pointer. Motion stops for people who prefer reduced motion."],
  ["Can I use one as a profile picture?", "Yes. Pass a name and the same name always gives the same jelly, or pin one with avatar. Set tile to circle, squircle or square to put it on a tile, and palette to soft, deep or mono for another set of colours."],
  ["Does it work with a strict Content Security Policy?", "Yes. Set embedStyles to false and load the stylesheet from persona-avatars/styles/jellies.css. The jelly itself has no inline style."],
];

const USAGE = `import Avatar from "${PACKAGE_NAME}/jellies";

<Avatar avatar="jellies/rascal" />
<Avatar name="Priya Nair" />          // a jelly made from a name
<Avatar avatar="jellies/guard" size={64} tile="circle" interactive />`;

const URL_API = `<img src="/api/avatar?avatar=jellies/rascal&tile=circle" alt="Rascal" />`;

export default function Page() {
  return (
    <>
      <main className={styles.page}>
        <div className={styles.inner}>
          <header className={styles.head}>
            <h1>Twelve jellies, all wobbling.</h1>
            <p>Glossy little blobs that squish, blink and jump. Click one to copy it, download it or see the code.</p>
          </header>
          <JelliesGallery />
          <section className={styles.use}>
            <h2>Use them</h2>
            <p>
              Jellies comes with <code>{PACKAGE_NAME}</code> 0.5.0 and newer.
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
                Friendly mascots for an app, a chat or support bot, a default for someone who has not uploaded a picture, a status or role
                badge, a game character or a team picker. Each jelly is a single SVG drawn from code, so it stays sharp at any size and
                loads with the page.
              </p>
            </section>
            <Faq questions={QUESTIONS} />
          </div>
        </div>
        <JsonLd data={{ "@type": "BreadcrumbList", itemListElement: [{ "@type": "ListItem", position: 1, name: "Home", item: SITE_URL }, { "@type": "ListItem", position: 2, name: "Jellies", item: `${SITE_URL}/jellies` }] }} />
      </main>
      <SiteFooter />
    </>
  );
}
