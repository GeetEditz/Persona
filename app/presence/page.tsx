import type { Metadata } from "next";
import CodeBlock from "@/components/site/code-block";
import Faq, { type Question } from "@/components/site/faq";
import SiteFooter from "@/components/site/footer";
import JsonLd from "@/components/site/json-ld";
import { PresenceGallery } from "@/components/site/presence-gallery";
import { INSTALL_COMMAND, PACKAGE_NAME, SITE_URL } from "@/lib/site";
import styles from "./presence.module.css";

const DESCRIPTION = "Presence is sixteen animated SVG faces for how work feels, each with a status badge in the corner. Focused, in flow, shipped, stuck, away. Free for React and the web.";

export const metadata: Metadata = { title: "Presence: faces for how work feels", description: DESCRIPTION, alternates: { canonical: "/presence" } };

const QUESTIONS: Question[] = [
  ["What is Presence?", "Presence is a set of sixteen small faces for people at work. Each one shows a mood or a status, such as focused, in a meeting, shipped or away, and has a status badge cut into its corner like the dots in a chat app."],
  ["Does it need JavaScript in the browser?", "No. A Presence face is plain SVG and CSS, so it works in server components and never hydrates. The blinking and the small lift on hover come from the stylesheet."],
  ["Can I choose the face for a person?", "Yes. Pass avatar to pin one, or pass a name and the same name always gives the same face. Set badge to false to drop the status badge."],
  ["Does it work with a strict Content Security Policy?", "Yes. Set embedStyles to false and load the stylesheet from persona-avatars/styles/presence.css. The drawing has no inline style and no filter."],
];

const USAGE = `import Avatar from "${PACKAGE_NAME}/presence";

<Avatar avatar="presence/focus" />
<Avatar name="Priya Nair" />            // a face made from a name
<Avatar avatar="presence/away" badge={false} />`;

const URL_API = `<img src="/api/avatar?avatar=presence/ship" alt="Shipped" />`;

export default function Page() {
  return (
    <>
      <main className={styles.page}>
        <div className={styles.inner}>
          <header className={styles.head}>
            <h1>Faces for how work feels.</h1>
            <p>Sixteen faces for team pages, status lists and dashboards. Each has a badge in the corner that says what is going on.</p>
          </header>
          <PresenceGallery />
          <section className={styles.use}>
            <h2>Use them</h2>
            <p>
              Presence comes with <code>{PACKAGE_NAME}</code> 0.3.0 and newer.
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
                A team page can show who is heads down and who is free. A standup board can give each person a face for the day. A
                project tracker can mark a task owner as blocked, reviewing or done. Each face is a single SVG drawn from code, so it
                stays sharp at any size and loads with the page.
              </p>
            </section>
            <Faq questions={QUESTIONS} />
          </div>
        </div>
        <JsonLd data={{ "@type": "BreadcrumbList", itemListElement: [{ "@type": "ListItem", position: 1, name: "Home", item: SITE_URL }, { "@type": "ListItem", position: 2, name: "Presence", item: `${SITE_URL}/presence` }] }} />
      </main>
      <SiteFooter />
    </>
  );
}
