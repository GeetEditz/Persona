"use client";

import { useRef, type ReactNode } from "react";

/** Tells the CSS where the pointer is along the meadow (0 to 1), so the characters beneath it rise. */
export default function Meadow({ children }: { children: ReactNode }) {
  const root = useRef<HTMLDivElement>(null);
  const set = (value: number) => root.current?.style.setProperty("--mx", String(value));
  return (
    <div
      ref={root}
      className="meadow"
      aria-hidden
      onPointerMove={(event) => {
        const box = event.currentTarget.getBoundingClientRect();
        set((event.clientX - box.left) / box.width);
      }}
      onPointerLeave={() => set(-1)}
    >
      {children}
    </div>
  );
}
