import type { Metadata } from "next";
import Faq, { type Question } from "@/components/site/faq";
import SiteFooter from "@/components/site/footer";
import JsonLd from "@/components/site/json-ld";
import Studio from "@/components/site/studio";
import { SITE_URL } from "@/lib/site";
import styles from "../moods/moods.module.css";

const DESCRIPTION = "Studio is a free avatar builder. Pick the skin, face, hair, glasses, outfit and backdrop of an animated SVG portrait, watch it follow your pointer, then copy the SVG, download a PNG, or take the React code and an image link.";

export const metadata: Metadata = { title: "Studio: build an animated avatar, then export it", description: DESCRIPTION, alternates: { canonical: "/studio" } };

const QUESTIONS: Question[] = [
  ["What is Studio?", "A builder for the Executive portraits. Start from any of the thirty-three people, change any part or colour, and the animated portrait updates as you go. Its eyes follow your pointer, it blinks, and it can talk, think or smile."],
  ["What can I take with me?", "A copy of the SVG, an SVG or PNG download, a link that opens the same avatar again, and code in three forms: a React component, an image URL for any page, and a plain function call for any framework."],
  ["Does the code match what I built?", "Yes. The code names the person you started from and lists only what you changed, so it stays short. The image link uses the same options, so an email, a README or a plain web page can show the avatar too."],
  ["Can I build the same avatar in my own app?", "Yes. Everything in Studio is the persona-avatars package: pass a preset to avatar and your changes to parts. Nothing here is private to this page."],
];

export default function Page() {
  return (
    <>
      <main className={styles.page}>
        <div className={styles.inner}>
          <header className={styles.head}>
            <h1>Build your own face.</h1>
            <p>Pick every part, watch it come alive, then take the SVG, a PNG or the code.</p>
          </header>
          <Studio />
          <div className={styles.words}>
            <section className="section">
              <h2>Made for real use</h2>
              <p>
                A founder who wants a portrait that looks like them, a team page that needs one style for everyone, a mascot for a
                product, or a profile picture for someone who has not uploaded one. Each avatar is one SVG drawn from code, so it stays
                sharp at any size and loads with the page.
              </p>
            </section>
            <Faq questions={QUESTIONS} />
          </div>
        </div>
        <JsonLd data={{ "@type": "BreadcrumbList", itemListElement: [{ "@type": "ListItem", position: 1, name: "Home", item: SITE_URL }, { "@type": "ListItem", position: 2, name: "Studio", item: `${SITE_URL}/studio` }] }} />
      </main>
      <SiteFooter />
    </>
  );
}
