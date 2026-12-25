import type { Metadata } from "next";
import CodeBlock from "@/components/site/code-block";
import Faq, { type Question } from "@/components/site/faq";
import SiteFooter from "@/components/site/footer";
import JsonLd from "@/components/site/json-ld";
import { MoodsGallery } from "@/components/site/moods-gallery";
import { INSTALL_COMMAND, PACKAGE_NAME, SITE_URL } from "@/lib/site";
import styles from "./moods.module.css";

const DESCRIPTION = "Moods is more than eighty bold, animated SVG faces, on round tiles, odd shapes, squares, or as creatures with no tile at all: starstruck, grumpy, overthinking, no signal. They blink, look around, talk and react on hover. Free for React and the web.";

export const metadata: Metadata = { title: "Moods: 80+ animated faces for every feeling", description: DESCRIPTION, alternates: { canonical: "/moods" } };

const QUESTIONS: Question[] = [
  ["What is Moods?", "Moods is a set of more than eighty flat, bold faces, one for each feeling: starstruck, grumpy, daydreaming, overthinking, furious, sleepy and more. They come in four sets: round tiles, diamonds and other shapes, true squares, and creatures that are their own shape."],
  ["How do they move?", "Eyes blink and look around, mouths talk, tears fall, stars twinkle, and a hover or a tap makes the whole tile react in its own way. It is all CSS, so there is no script to load, and motion stops for people who prefer reduced motion."],
  ["Can I choose the mood for a person?", "Yes. Pass avatar to pin one, or pass a name and the same name always gives the same mood. Set motion to off, hover, auto or always."],
  ["Does it work with a strict Content Security Policy?", "Yes. Set embedStyles to false and load the stylesheet from persona-avatars/styles/moods.css. The drawing has no inline style, no filter and no gradient."],
];

const USAGE = `import Avatar from "${PACKAGE_NAME}/moods";

<Avatar avatar="moods/spark" />
<Avatar name="Priya Nair" />          // a mood made from a name
<Avatar avatar="moods/cool" size={64} motion="always" />`;

const URL_API = `<img src="/api/avatar?avatar=moods/spark" alt="Starstruck" />`;

export default function Page() {
  return (
    <>
      <main className={styles.page}>
        <div className={styles.inner}>
          <header className={styles.head}>
            <h1>A face for every feeling.</h1>
            <p>More than eighty bold faces that blink, look around and talk. Click one to copy it, download it or see the code.</p>
          </header>
          <MoodsGallery />
          <section className={styles.use}>
            <h2>Use them</h2>
            <p>
              Moods comes with <code>{PACKAGE_NAME}</code> 0.4.0 and newer.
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
                Reactions on a comment, a mood check in a standup, a friendly error page, a game lobby, a chat list, or a profile
                picture for someone who has not uploaded one. Each face is a single SVG drawn from code, so it stays sharp at any size
                and loads with the page.
              </p>
            </section>
            <Faq questions={QUESTIONS} />
          </div>
        </div>
        <JsonLd data={{ "@type": "BreadcrumbList", itemListElement: [{ "@type": "ListItem", position: 1, name: "Home", item: SITE_URL }, { "@type": "ListItem", position: 2, name: "Moods", item: `${SITE_URL}/moods` }] }} />
      </main>
      <SiteFooter />
    </>
  );
}
