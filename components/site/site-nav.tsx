"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { RollText } from "@/components/roll-text";
import { SITE_NAME } from "@/lib/site";
import BrandMark from "./brand-mark";
import NavActions from "./nav-actions";

const LINKS = [
  { href: "/library", label: "Library" },
  { href: "/blips", label: "Blips" },
  { href: "/moods", label: "Moods" },
  { href: "/gems", label: "Gems" },
  { href: "/blooms", label: "Blooms" },
  { href: "/planets", label: "Planets" },
  { href: "/jellies", label: "Jellies" },
  { href: "/doodles", label: "Doodles" },
  { href: "/studio", label: "Studio" },
  { href: "/presence", label: "Presence" },
  { href: "/docs", label: "Docs" },
];

export default function SiteNav() {
  const path = usePathname();
  return (
    <header className="nav" data-home={path === "/"}>
      <Link href="/" className="brand" aria-label={`${SITE_NAME} home`}>
        <BrandMark size={32} interactive tabIndex={-1} role="presentation" aria-hidden />
        {SITE_NAME.toLowerCase()}
      </Link>
      <nav className="nav-links" aria-label="Main">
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
