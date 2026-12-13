"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { Nunito } from "next/font/google";
import { Blip } from "./blip";
import { EMOTES } from "./mascot-outing";
import { REACH_EVENT } from "@/lib/site";
import type { BlipId } from "persona-avatars/blips";
import "./blips-hero.css";

const nunito = Nunito({ subsets: ["latin", "latin-ext"], weight: "900" });

/** Left to right, as on the banner. `order` is when each pops up: the middle first. */
const CAST = [
  { id: "tempo", order: 4 }, { id: "seeker", order: 2 }, { id: "chatty", order: 1 }, { id: "spark", order: 3 }, { id: "coder", order: 5 },
] as const;

/** `preview` is the same banner as a small picture: no heading, no buttons. */
export function BlipsHero({ preview = false }: { preview?: boolean }) {
  const Root = preview ? "div" : "section";
  const Word = preview ? "div" : "h1";
  const host = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(true);
  const [stood, setStood] = useState<BlipId | null>(null);
  useEffect(() => {
    if (!preview) return;
    const reach = (event: Event) => setStood((event as CustomEvent<BlipId | null>).detail);
    addEventListener(REACH_EVENT, reach);
    return () => removeEventListener(REACH_EVENT, reach);
  }, [preview]);
  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting));
    observer.observe(host.current!);
    return () => observer.disconnect();
  }, []);

  return (
    <Root ref={host} className={preview ? "blips-hero blips-preview" : "blips-hero"} data-off={visible ? undefined : ""}>
      <div className="blips-sky" aria-hidden />
      <Word className={`blips-word ${nunito.className}`} aria-label={preview ? undefined : "Blips"}>
        {["B", "l", "i", "p", "s"].map((letter, i) => (
          <span key={letter} className="blips-letter" style={{ "--i": i } as CSSProperties} aria-hidden>
            {letter === "i" ? (
              <>
                ı<span className="blips-dot" />
              </>
            ) : (
              letter
            )}
          </span>
        ))}
      </Word>
      <div className="blips-row">
        {CAST.map(({ id, order }) => (
          <div key={id} className={`blips-cast blips-${id}`} style={{ "--order": order } as CSSProperties}>
            <Blip id={id} still={preview} state={stood === id ? EMOTES[id] : "idle"} />
          </div>
        ))}
      </div>
    </Root>
  );
}
