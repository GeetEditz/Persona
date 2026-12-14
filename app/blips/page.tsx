import type { Metadata } from "next";
import JsonLd from "@/components/site/json-ld";
import CodeBlock from "@/components/site/code-block";
import { BlipsGallery } from "@/components/site/blips-gallery";
import { BlipsHero } from "@/components/site/blips-hero";
import SiteFooter from "@/components/site/footer";
import Faq, { type Question } from "@/components/site/faq";
import { INSTALL_COMMAND, PACKAGE_NAME, SITE_URL } from "@/lib/site";
import styles from "./blips.module.css";

const DESCRIPTION = "Blips are eight animated SVG mascots for AI agents and chatbots, with thinking, talking, listening and working states. Free for React and the web.";

export const metadata: Metadata = { title: "Blips: animated AI agent avatars", description: DESCRIPTION, alternates: { canonical: "/blips" } };

const QUESTIONS: Question[] = [
  ["What are Blips?", "Blips are eight small animated mascots that give an AI agent or chatbot a face. Each one has a colour, a shape and a job: chat, research, coding, writing, data, security, scheduling or ideas."],
  ["How do I show that my agent is busy?", "Change the state prop. Use thinking while you wait for the model, talking while the answer streams, working during a tool call, and error when something fails."],
  ["Can a Blip lip sync to speech?", "Yes. Pass amplitude, a number from 0 to 1 taken from your audio, and the mouth follows it."],
  ["Are Blips accessible?", "Give one a title and it is announced to screen readers. Interactive Blips work from the keyboard, and all motion stops for people who ask for reduced motion."],
];

const USAGE = `import Avatar from "${PACKAGE_NAME}/blips";

<Avatar avatar="blips/chatty" state="thinking" interactive />
<Avatar agent="research" />          // pick by job
<Avatar name="bot-42" />             // made from a name
<Avatar avatar="blips/chatty" state="talking" amplitude={level} />  // lip sync, 0 to 1`;

const URL_API = `<img src="/api/avatar?avatar=blips/seeker&state=happy" alt="Seeker" />`;

export default function Page() {
  return (
    <>
      <main className={styles.page}>
        <BlipsHero />
        <div className={styles.inner}>
          <header className={styles.head}>
            <h2>Friendly faces for your AI.</h2>
            <p>Blips are soft little mascots for chatbots, copilots and agents. Pick a state, then click or tap one.</p>
          </header>
          <BlipsGallery />
          <section className={styles.use}>
            <h2>Use them</h2>
            <p>
              Blips come with <code>{PACKAGE_NAME}</code> 0.2.0 and newer.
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
                A support chat can show Chatty thinking while it looks up an order, then talking as the reply appears. A dashboard that
                runs several agents can give each job its own Blip, so people can tell at a glance which one is searching, which one is
                writing and which one has stopped with an error. Because a name always returns the same Blip, you can also give one to
                every bot or workspace your users create without storing a picture for it.
              </p>
              <p>
                Each Blip is a single SVG drawn from code. Without interaction it needs no JavaScript in the browser, and it stays sharp
                from a small chat bubble to a full page illustration.
              </p>
            </section>
            <Faq questions={QUESTIONS} />
          </div>
        </div>
      <JsonLd data={{ "@type": "BreadcrumbList", itemListElement: [{ "@type": "ListItem", position: 1, name: "Home", item: SITE_URL }, { "@type": "ListItem", position: 2, name: "Blips", item: `${SITE_URL}/blips` }] }} />
      </main>
      <SiteFooter />
    </>
  );
}
