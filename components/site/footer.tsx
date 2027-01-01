import Link from "next/link";
import { ALL_ITEMS } from "@/lib/explore";
import FooterLetters from "./footer-letters";

/** Characters from every collection, spread so neighbours rarely match. */
const SOURCES = Array.from({ length: 64 }, (_, i) => {
  const item = ALL_ITEMS[(i * 37 + 11) % ALL_ITEMS.length];
  return `/api/avatar?pack=${item.pack}&avatar=${item.id}&motion=always&size=128`;
});

/** A line and the links, then the word "persona" spelled out in its own characters. */
export default function SiteFooter() {
  return (
    <footer className="foot">
      <div className="foot-top">
        <div className="foot-lead">
          <h2>Every name deserves a face.</h2>
        </div>
        <nav className="foot-links" aria-label="Footer">
          <Link href="/collections">Collections</Link>
          <Link href="/explore">Explore</Link>
          <Link href="/studio">Studio</Link>
          <Link href="/docs">Docs</Link>
          <a href="https://www.npmjs.com/package/persona-avatars" target="_blank" rel="noreferrer">npm</a>
          <a href="https://x.com/geetmore__" target="_blank" rel="noreferrer">X</a>
        </nav>
      </div>
      <FooterLetters sources={SOURCES} />
    </footer>
  );
}
