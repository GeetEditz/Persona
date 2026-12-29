import type { Metadata } from "next";
import CodeBlock from "@/components/site/code-block";
import Faq, { type Question } from "@/components/site/faq";
import SiteFooter from "@/components/site/footer";
import JsonLd from "@/components/site/json-ld";
import { BloomsGallery } from "@/components/site/blooms-gallery";
import { INSTALL_COMMAND, PACKAGE_NAME, SITE_URL } from "@/lib/site";
import styles from "../moods/moods.module.css";

const DESCRIPTION = "Blooms is forty-seven animated flower avatars: real flowers seen from above, little flower characters with faces, and elemental flowers made of fire, ice, lightning and stars. Petals sway, eyes blink, and the flower leans toward your pointer. Free for React and the web.";

export const metadata: Metadata = { title: "Blooms: 47 animated flower avatars", description: DESCRIPTION, alternates: { canonical: "/blooms" } };

const QUESTIONS: Question[] = [
  ["What is Blooms?", "Blooms is a set of forty-seven flowers in four sets. Wild and Garden are real flowers seen from above, such as daisy, rose, sunflower and lotus. Buddies are flowers with faces, leaves and orbiting rings. Elements are flowers made of nebula, ice, lightning, fire and glass."],
  ["How are they made?", "Nothing is drawn by hand. Each flower is a few rings of petals, each petal is one curve with its own gradient, and the centre is seeds or stamens. That is why the rings turn from a dark throat to a bright tip."],
  ["How do they move?", "Each ring of petals sways in turn, the heart pulses, pollen drifts up, and on hover the whole flower blooms. Buddies blink and their rings orbit, and Elements flicker, glitch and twinkle. In an interactive flower it leans toward your pointer. Motion stops for people who prefer reduced motion."],
  ["Can I use one as a profile picture?", "Yes. Pass a name and the same name always gives the same flower, or pin one with avatar. Set tile to circle, squircle or square to put it on a tile, and palette to soft, deep or mono for another set of colours."],
  ["Does it work with a strict Content Security Policy?", "Yes. Set embedStyles to false and load the stylesheet from persona-avatars/styles/blooms.css. The flower itself has no inline style."],
];

const USAGE = `import Avatar from "${PACKAGE_NAME}/blooms";

<Avatar avatar="blooms/rose" />
<Avatar name="Priya Nair" />          // a flower made from a name
<Avatar avatar="blooms/daisy" size={64} tile="circle" interactive />`;

const URL_API = `<img src="/api/avatar?avatar=blooms/sunflower&tile=circle" alt="Sunflower" />`;

export default function Page() {
  return (
    <>
      <main className={styles.page}>
        <div className={styles.inner}>
          <header className={styles.head}>
            <h1>Forty-seven flowers, all in bloom.</h1>
            <p>Flowers seen from above, swaying as they open. Click one to copy it, download it or see the code.</p>
          </header>
          <BloomsGallery />
          <section className={styles.use}>
            <h2>Use them</h2>
            <p>
              Blooms comes with <code>{PACKAGE_NAME}</code> 0.5.0 and newer.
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
                Garden and plant apps, florists, wellness and journaling tools, a streak that grows, a thank-you page, a calm default for
                someone who has not uploaded a picture, or a reaction on a post. Each flower is a single SVG drawn from code, so it stays
                sharp at any size and loads with the page.
              </p>
            </section>
            <Faq questions={QUESTIONS} />
          </div>
        </div>
        <JsonLd data={{ "@type": "BreadcrumbList", itemListElement: [{ "@type": "ListItem", position: 1, name: "Home", item: SITE_URL }, { "@type": "ListItem", position: 2, name: "Blooms", item: `${SITE_URL}/blooms` }] }} />
      </main>
      <SiteFooter />
    </>
  );
}
