"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { RollText } from "@/components/roll-text";
import { SITE_NAME } from "@/lib/site";
import NavActions from "./nav-actions";

const LINKS = [
  { href: "/library", label: "Library" },
  { href: "/docs", label: "Docs" },
];

export default function SiteNav() {
  const path = usePathname();
  return (
    <header className="nav" data-home={path === "/"}>
      <Link href="/" className="brand">
        <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true">
          <circle cx="12" cy="12" r="11" fill="var(--ink)" />
          <circle cx="12" cy="10" r="4" fill="var(--paper)" />
          <path d="M5 20c1-4 4-5.5 7-5.5s6 1.500 7 5.500a11 11 0 0 1-14 0z" fill="var(--paper)" />
        </svg>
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
