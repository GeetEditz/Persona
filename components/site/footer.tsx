import Link from "next/link";
import { PersonaMark } from "persona-avatars/mark";
import { COLLECTION_GROUPS, TOOLS } from "@/lib/collections";
import { NPM_URL, REPO_URL, SITE_NAME, X_URL } from "@/lib/site";

export default function SiteFooter() {
  return (
    <footer className="footer">
      <div className="footer-top">
        <div className="footer-brand">
          <b><PersonaMark size={30} motion="hover" embedStyles={false} />{SITE_NAME.toLowerCase()}</b>
          <p>Animated SVG avatars for React and the web. Free and open source.</p>
        </div>
        {COLLECTION_GROUPS.map((group) => (
          <div key={group.title} className="footer-col">
            <h3>{group.title}</h3>
            {group.items.map((item) => <Link key={item.href} href={item.href}>{item.name}</Link>)}
          </div>
        ))}
        <div className="footer-col">
          <h3>Build</h3>
          {TOOLS.map((tool) => <Link key={tool.href} href={tool.href}>{tool.name}</Link>)}
          <Link href="/collections">All collections</Link>
          <a href={NPM_URL} target="_blank" rel="noopener noreferrer">npm</a>
          <a href={REPO_URL} target="_blank" rel="noopener noreferrer">GitHub</a>
          <a href={X_URL} target="_blank" rel="noopener noreferrer">X</a>
        </div>
      </div>
      <div className="footer-base"><span>MIT licensed</span><span>Made by Geet</span></div>
    </footer>
  );
}
