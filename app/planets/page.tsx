import type { Metadata } from "next";
import CodeBlock from "@/components/site/code-block";
import Faq, { type Question } from "@/components/site/faq";
import SiteFooter from "@/components/site/footer";
import JsonLd from "@/components/site/json-ld";
import { PlanetsGallery } from "@/components/site/planets-gallery";
import { INSTALL_COMMAND, PACKAGE_NAME, SITE_URL } from "@/lib/site";
import styles from "../moods/moods.module.css";

const DESCRIPTION = "Planets is twenty animated planet avatars: gas giants, ocean and ice worlds, lava and desert worlds, and strange ones. Cloud bands flow, storms turn, moons orbit, and the light follows your pointer. Free for React and the web.";

export const metadata: Metadata = { title: "Planets: 20 animated planet avatars", description: DESCRIPTION, alternates: { canonical: "/planets" } };

const QUESTIONS: Question[] = [
  ["What is Planets?", "Planets is a set of twenty worlds, drawn as SVG: gas giants in bands, ocean and ice worlds, lava and desert worlds, and strange ones in colours that should not exist. Some have a ring, a moon or a storm."],
  ["How are they made?", "Each planet is a sphere with a gradient body, bands of cloud, a shadow on the far side and a glowing rim of atmosphere. They are built from a few colours and a list of bands, so there are no images to load."],
  ["How do they move?", "The cloud bands flow across the planet, some in opposite directions, storms turn, moons orbit, and small stars twinkle. On hover everything speeds up, and in an interactive planet the light follows your pointer. Motion stops for people who prefer reduced motion."],
  ["Can I use one as a profile picture?", "Yes. Pass a name and the same name always gives the same world, or pin one with avatar. Set tile to circle, squircle or square to put it on a tile, and palette to soft, deep or mono for another set of colours."],
  ["Does it work with a strict Content Security Policy?", "Yes. Set embedStyles to false and load the stylesheet from persona-avatars/styles/planets.css. The planet itself has no inline style."],
];

const USAGE = `import Avatar from "${PACKAGE_NAME}/planets";

<Avatar avatar="planets/aurelia" />
<Avatar name="Priya Nair" />          // a world made from a name
<Avatar avatar="planets/fathom" size={64} tile="circle" interactive />`;

const URL_API = `<img src="/api/avatar?avatar=planets/aurelia&tile=circle" alt="Aurelia" />`;

export default function Page() {
  return (
    <>
      <main className={styles.page}>
        <div className={styles.inner}>
          <header className={styles.head}>
            <h1>Twenty worlds, all turning.</h1>
            <p>Planets with moving clouds, storms and moons. Click one to copy it, download it or see the code.</p>
          </header>
          <PlanetsGallery />
          <section className={styles.use}>
            <h2>Use them</h2>
            <p>
              Planets comes with <code>{PACKAGE_NAME}</code> 0.5.0 and newer.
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
                Space and science apps, games, a team or workspace picker, a server or project icon, a status or plan tier, a loyalty
                level, or a friendly default for someone who has not uploaded a picture. Each planet is a single SVG drawn from code, so it
                stays sharp at any size and loads with the page.
              </p>
            </section>
            <Faq questions={QUESTIONS} />
          </div>
        </div>
        <JsonLd data={{ "@type": "BreadcrumbList", itemListElement: [{ "@type": "ListItem", position: 1, name: "Home", item: SITE_URL }, { "@type": "ListItem", position: 2, name: "Planets", item: `${SITE_URL}/planets` }] }} />
      </main>
      <SiteFooter />
    </>
  );
}
