import type { Metadata } from "next";
import JsonLd from "@/components/site/json-ld";
import { SITE_URL } from "@/lib/site";
import SiteFooter from "@/components/site/footer";
import Library from "@/components/site/library";
import Faq, { type Question } from "@/components/site/faq";
import "./library.css";

const DESCRIPTION = "Browse Persona's animated SVG avatars: try any name, filter by skin tone, outfit or accessory, then copy the code or download SVG and PNG files.";

export const metadata: Metadata = { title: "Animated SVG avatar library", description: DESCRIPTION, alternates: { canonical: "/library" } };

const QUESTIONS: Question[] = [
  ["How do I download an avatar?", "Use the svg link under any portrait, or Download SVG and Download PNG under the name you typed. The whole Executive pack is also available as one ZIP file."],
  ["What is the difference between SVG and PNG here?", "The SVG stays sharp at any size and keeps its animation. The PNG is a single still frame, useful for email, documents and tools that do not accept SVG."],
  ["How do I use a portrait in my app?", "Click a portrait to copy its JSX. Install persona-avatars, paste the line, and the same face renders on the server and in the browser."],
  ["Can I change the colours?", "Yes. Pick a palette and a shape from the dock, or pass your own colours as a prop. Backdrop and tie colours change; skin and hair are never recoloured."],
];

export default function LibraryPage() {
  return (
    <>
      <Library />
      <div className="page library-about">
        <section className="section">
          <h2>About this library</h2>
          <p>
            Everything on this page comes from the persona-avatars package. The Executive portraits are built from parts such as face
            shape, skin tone, hair, glasses and outfit, so a name or a user ID always produces the same person. The finished portraits
            are pinned versions of those combinations that you can ask for by id.
          </p>
          <p>
            Teams use them for people who have not uploaded a photo: account menus, member lists, comment threads, support chats and
            dashboards. A photo can be passed as well, with the portrait shown if it fails to load. The sketch characters below the
            portraits are a separate illustrated set for pages that want something more playful.
          </p>
        </section>
        <Faq questions={QUESTIONS} id="library-faq" />
      </div>
      <JsonLd data={{ "@type": "BreadcrumbList", itemListElement: [{ "@type": "ListItem", position: 1, name: "Home", item: SITE_URL }, { "@type": "ListItem", position: 2, name: "Library", item: `${SITE_URL}/library` }] }} />
      <SiteFooter />
    </>
  );
}
