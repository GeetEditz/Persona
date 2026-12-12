"use client";

/*
  RollText: on hover or focus, each letter rolls over in turn, left to right, to show the next face: the
  same word, or a different one. Two styles: "slide" (the letter slides up and out as the next slides in)
  and "drum" (each letter sits on a small cylinder that turns a quarter). Self-contained: React only.
*/

import { useState, type CSSProperties, type ElementType } from "react";

export type RollTextProps = {
  text: string;
  /** What rolls into view. Defaults to the same text. */
  to?: string;
  variant?: "slide" | "drum";
  /** Delay between letters, ms. */
  stagger?: number;
  duration?: number;
  /** Roll back the other way on leave, instead of continuing. */
  reverse?: boolean;
  /** Element to render, e.g. "a" or "button". */
  as?: ElementType;
  /** Colour of the incoming face. */
  toColor?: string;
  className?: string;
  style?: CSSProperties;
};

const EASE = "cubic-bezier(0.65, 0, 0.25, 1)";

export function RollText({
  text,
  to,
  variant = "slide",
  stagger = 28,
  duration = 520,
  reverse = true,
  as: Tag = "span",
  toColor,
  className,
  style,
}: RollTextProps) {
  const [on, setOn] = useState(false);
  const next = to ?? text;
  const reduced = typeof window !== "undefined" && matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Two layers in the same spot: the current text rolls out and the next rolls in, letter by letter.
  // Each keeps its own spacing, so the two can be different words of different lengths.
  const row = (str: string, incoming: boolean) => {
    const n = str.length;
    return (
      <span style={{ gridArea: "1 / 1", whiteSpace: "pre", color: incoming ? toColor : undefined }}>
        {[...str].map((c, i) => {
          const order = on || !reverse ? i : n - 1 - i;
          const shown = incoming ? on : !on;
          const away = variant === "drum" ? (incoming ? "rotateX(-90deg)" : "rotateX(90deg)") : incoming ? "translateY(105%)" : "translateY(-105%)";
          return (
            <span
              key={i}
              style={{
                display: "inline-block",
                whiteSpace: "pre",
                backfaceVisibility: "hidden",
                transformOrigin: variant === "drum" ? "50% 50% -0.55em" : undefined,
                transform: shown ? "none" : away,
                opacity: variant === "drum" && !shown ? 0 : 1,
                transition: reduced ? "none" : `transform ${duration}ms ${EASE} ${order * stagger}ms, opacity ${duration * 0.6}ms ${EASE} ${order * stagger}ms`,
              }}
            >
              {c}
            </span>
          );
        })}
      </span>
    );
  };

  const letters = (
    <span
      style={{
        display: "inline-grid",
        verticalAlign: "top",
        overflow: variant === "slide" ? "hidden" : "visible",
        perspective: variant === "drum" ? "6em" : undefined,
        // A little room so descenders and accents aren't cut by the clip.
        padding: "0.08em 0",
        margin: "-0.08em 0",
      }}
    >
      {row(text, false)}
      {row(next, true)}
    </span>
  );

  return (
    <Tag
      className={className}
      aria-label={text}
      onPointerEnter={() => setOn(true)}
      onPointerLeave={() => setOn(false)}
      onFocus={() => setOn(true)}
      onBlur={() => setOn(false)}
      style={{ display: "inline-block", whiteSpace: "nowrap", ...style }}
    >
      <span aria-hidden>{letters}</span>
    </Tag>
  );
}
