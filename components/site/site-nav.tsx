"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useId, useRef, useState } from "react";
import { RollText } from "@/components/roll-text";
import { ALL_COLLECTIONS, COLLECTION_GROUPS, sampleUrl } from "@/lib/collections";
import { SITE_NAME } from "@/lib/site";
import BrandMark from "./brand-mark";
import NavActions from "./nav-actions";

const LINKS = [
  { href: "/explore", label: "Explore" },
  { href: "/studio", label: "Studio" },
  { href: "/docs", label: "Docs" },
];

export default function SiteNav() {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  const [hover, setHover] = useState(ALL_COLLECTIONS[1]);
  const menuId = useId();
  const root = useRef<HTMLDivElement>(null);
  const inCollections = path === "/collections" || ALL_COLLECTIONS.some((c) => path.startsWith(c.href));

  useEffect(() => {
    if (!open) return;
    const onDown = (event: PointerEvent) => !root.current?.contains(event.target as Node) && setOpen(false);
    const onKey = (event: KeyboardEvent) => event.key === "Escape" && setOpen(false);
    addEventListener("pointerdown", onDown);
    addEventListener("keydown", onKey);
    return () => {
      removeEventListener("pointerdown", onDown);
      removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <header className="nav" data-home={path === "/"}>
      <Link href="/" className="brand" aria-label={`${SITE_NAME} home`}>
        <BrandMark size={32} interactive tabIndex={-1} role="presentation" aria-hidden />
        {SITE_NAME.toLowerCase()}
      </Link>
      <nav className="nav-links" aria-label="Main">
        <div className="nav-menu" ref={root}>
          <button type="button" className="nav-trigger" aria-expanded={open} aria-controls={open ? menuId : undefined} aria-current={inCollections ? "page" : undefined} onClick={() => setOpen((o) => !o)}>
            Collections
            <svg viewBox="0 0 12 12" width="10" height="10" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M2.5 4.5 6 8l3.5-3.5" /></svg>
          </button>
          {open && (
            <div id={menuId} className="nav-panel" onClick={(event) => (event.target as HTMLElement).closest("a") && setOpen(false)}>
              <div className="nav-body">
              <div className="nav-cols">
                {COLLECTION_GROUPS.map((group) => (
                  <div key={group.title} className="nav-col">
                    <p className="nav-group">{group.title}</p>
                    {group.items.map((item) => (
                      <Link key={item.href} href={item.href} className="nav-item" onPointerEnter={() => setHover(item)} onFocus={() => setHover(item)} aria-current={path.startsWith(item.href) ? "page" : undefined}>
                        <span className="nav-item-name">{item.name}<em>{item.count}</em></span>
                        <span className="nav-item-blurb">{item.blurb}</span>
                      </Link>
                    ))}
                  </div>
                ))}
              </div>
              <aside className="nav-peek" aria-hidden>
                <div className="nav-peek-grid" key={hover.href}>
                  {hover.samples.map((sample, i) => (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img key={sample} src={sampleUrl(hover, sample)} alt="" width={80} height={80} style={{ animationDelay: `${i * 60}ms` }} />
                  ))}
                </div>
                <p><b>{hover.name}</b> {hover.count}</p>
              </aside>
              </div>
              <Link href="/collections" className="nav-all">Browse every collection <span aria-hidden>→</span></Link>
            </div>
          )}
        </div>
        {LINKS.map((link) => (
          <Link key={link.href} href={link.href} aria-current={path.startsWith(link.href) ? "page" : undefined}>
            <RollText text={link.label} />
          </Link>
        ))}
      </nav>
      <NavActions />
    </header>
  );
}
