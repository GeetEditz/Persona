"use client";

import Link from "next/link";
import { useRef, useState, type FocusEvent } from "react";
import { BANNER_EVENT } from "@/lib/site";
import { BlipsHero } from "./blips-hero";

/** The homepage pill. Hovering or focusing it shows the Blips banner. */
export function BlipsAnnounce() {
  // Nothing is drawn until first asked for, and each visit plays the entrance again.
  const [visit, setVisit] = useState(0);
  const card = useRef<HTMLAnchorElement>(null);
  const tell = (open: boolean) => dispatchEvent(new CustomEvent(BANNER_EVENT, { detail: open ? card.current : null }));
  const show = () => {
    // The same conditions as the card's CSS.
    if (!matchMedia("(hover: hover) and (min-height: 520px)").matches) return;
    setVisit((n) => n + 1);
    tell(true);
  };
  const leave = () => {
    // Keyboard focus keeps the card open.
    if (!card.current?.parentElement?.contains(document.activeElement)) tell(false);
  };
  const blur = (event: FocusEvent) => {
    if (!event.currentTarget.contains(event.relatedTarget)) tell(false);
  };
  return (
    <div className="announce-wrap blur-in" onPointerEnter={show} onPointerLeave={leave} onFocus={show} onBlur={blur}>
      <Link href="/blips" className="announce">
        <i aria-hidden="true" />
        Blips are live: meet the AI agent avatars
        <span aria-hidden="true">→</span>
      </Link>
      <Link ref={card} href="/blips" className="announce-card" tabIndex={-1} aria-hidden="true">
        {visit > 0 && <BlipsHero key={visit} preview />}
      </Link>
    </div>
  );
}
