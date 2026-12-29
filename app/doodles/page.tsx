import type { Metadata } from "next";
import CodeBlock from "@/components/site/code-block";
import Faq, { type Question } from "@/components/site/faq";
import SiteFooter from "@/components/site/footer";
import JsonLd from "@/components/site/json-ld";
import { DoodlesGallery } from "@/components/site/doodles-gallery";
import { INSTALL_COMMAND, PACKAGE_NAME, SITE_URL } from "@/lib/site";
import styles from "../moods/moods.module.css";

const DESCRIPTION = "Doodles is forty crayon-drawn animated characters: waxy oil-pastel colour, thick marker lines, big noses and rosy cheeks, and an outline that boils like hand-drawn film. They blink, sway, nod and carry a prop. Free for React and the web.";

export const metadata: Metadata = { title: "Doodles: 40 crayon-drawn animated characters", description: DESCRIPTION, alternates: { canonical: "/doodles" } };

const QUESTIONS: Question[] = [
  ["What is Doodles?", "Doodles is a set of forty crayon-drawn characters in six groups: adventurers, characters, people at work, legends, players and folk. There is a skier, a pirate, a viking, an astronaut, a firefighter, a nurse, a ninja, a wizard, a clown, a tennis player, a gamer, a yogi, a mariachi, a pharaoh and many more. Each is dressed for somewhere and has something small floating nearby."],
  ["How do they look hand-drawn?", "They are flat shapes in oil-pastel colours with thick black marker strokes, big round noses and rosy cheeks. A filter roughens the edges and breaks the colour up like wax crayon on paper. It is all SVG drawn from code, with no images to load."],
  ["What is the boil?", "In hand-drawn film every frame is drawn again, so the outline shimmers. Each doodle holds three copies of the drawing with different wobble, and CSS shows them one after another. Motion stops for people who prefer reduced motion, and a PNG shows the first frame."],
  ["Can I use one as a profile picture?", "Yes. Pass a name and the same name always gives the same doodle, or pin one with avatar. Set tile to circle, squircle or square to put it on paper, and palette to soft, deep or mono for another set of colours."],
  ["Does it work with a strict Content Security Policy?", "Yes. Set embedStyles to false and load the stylesheet from persona-avatars/styles/doodles.css. The doodle itself has no inline style."],
];

const USAGE = `import Avatar from "${PACKAGE_NAME}/doodles";

<Avatar avatar="doodles/pip" />
<Avatar name="Priya Nair" />          // a doodle made from a name
<Avatar avatar="doodles/barnacle" size={64} tile="circle" interactive />`;

const URL_API = `<img src="/api/avatar?avatar=doodles/pip&tile=circle" alt="Pip" />`;

export default function Page() {
  return (
    <>
      <main className={styles.page}>
        <div className={styles.inner}>
          <header className={styles.head}>
            <h1>Forty characters in crayon.</h1>
            <p>Crayon-drawn characters with a boiling outline that blink, sway and nod. Click one to copy it, download it or see the code.</p>
          </header>
          <DoodlesGallery />
          <section className={styles.use}>
            <h2>Use them</h2>
            <p>
              Doodles comes with <code>{PACKAGE_NAME}</code> 0.5.0 and newer.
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
                Friendly default pictures for people who have not uploaded one, a team or community page, an onboarding or empty-state
                illustration, a character for a story or a game, or a warm alternative to initials. Each doodle is a single SVG drawn from
                code, so it stays sharp at any size and loads with the page.
              </p>
            </section>
            <Faq questions={QUESTIONS} />
          </div>
        </div>
        <JsonLd data={{ "@type": "BreadcrumbList", itemListElement: [{ "@type": "ListItem", position: 1, name: "Home", item: SITE_URL }, { "@type": "ListItem", position: 2, name: "Doodles", item: `${SITE_URL}/doodles` }] }} />
      </main>
      <SiteFooter />
    </>
  );
}
