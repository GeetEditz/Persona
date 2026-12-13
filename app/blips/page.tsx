import type { Metadata } from "next";
import CodeBlock from "@/components/site/code-block";
import { BlipsGallery } from "@/components/site/blips-gallery";
import { BlipsHero } from "@/components/site/blips-hero";
import SiteFooter from "@/components/site/footer";
import { INSTALL_COMMAND, PACKAGE_NAME } from "@/lib/site";
import styles from "./blips.module.css";

export const metadata: Metadata = { title: "Blips", description: "Animated AI agent mascots for chatbots, copilots and agents." };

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
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
