"use client";

import { useEffect, useRef, useState } from "react";

const W = 1100, H = 350, CELL = 64;

/**
 * "persona" spelled in people: the word is a clip, and the characters behind it fill the letters. A dim veil covers
 * everything except a spotlight that follows the pointer, so the letters light up under it. The images only mount once
 * the footer scrolls into view.
 */
export default function FooterLetters({ sources }: { sources: string[] }) {
  const root = useRef<HTMLDivElement>(null);
  const [shown, setShown] = useState(false);
  useEffect(() => {
    const node = root.current;
    if (!node) return;
    const watcher = new IntersectionObserver(([entry]) => { if (entry.isIntersecting) { setShown(true); watcher.disconnect(); } }, { rootMargin: "200px" });
    watcher.observe(node);
    return () => watcher.disconnect();
  }, []);
  const cols = Math.ceil(W / CELL), rows = Math.ceil(H / CELL);
  return (
    <div
      ref={root}
      className="foot-letters"
      aria-hidden
      onPointerMove={(event) => {
        const box = event.currentTarget.getBoundingClientRect();
        event.currentTarget.style.setProperty("--px", `${((event.clientX - box.left) / box.width) * 100}%`);
        event.currentTarget.style.setProperty("--py", `${((event.clientY - box.top) / box.height) * 100}%`);
      }}
      onPointerLeave={(event) => { event.currentTarget.style.setProperty("--px", "-50%"); event.currentTarget.style.setProperty("--py", "-50%"); }}
    >
      <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="xMidYMax meet">
        <defs>
          <clipPath id="foot-word">
            <text x="0" y="222" textLength={W} lengthAdjust="spacingAndGlyphs" fontSize="330" fontWeight="900" letterSpacing="-14" style={{ fontFamily: "var(--font-display), system-ui, sans-serif" }}>persona</text>
          </clipPath>
        </defs>
        <g clipPath="url(#foot-word)">
          <rect width={W} height={H} fill="color-mix(in srgb, var(--ink) 9%, var(--paper))" />
          {shown &&
            Array.from({ length: cols * rows }, (_, i) => {
              const col = i % cols, row = Math.floor(i / cols);
              const src = sources[(i * 7 + row * 3) % sources.length];
              return <image key={i} href={src} x={col * CELL - 4 + (row % 2) * 16} y={row * CELL - 6} width={CELL + 8} height={CELL + 8} style={{ "--d": ((i * 37) % 50) / 10 } as React.CSSProperties} />;
            })}
        </g>
      </svg>
    </div>
  );
}
