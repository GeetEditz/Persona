"use client";

/*
  TypeSpecimen: a headline that shows its anatomy, like a foundry specimen sheet. Hover it and hairlines
  draw across at the ascender, cap height, x-height, baseline and descender, each with its measurement.
  Move along the word and each letter is boxed with its advance width in ems. The metrics are measured
  from the font actually in use, so they're right for any typeface. Self-contained: React only.
*/

import { useCallback, useEffect, useRef, useState, type CSSProperties } from "react";

export type TypeSpecimenProps = {
  /** One line of text. */
  children: string;
  /** "hover" shows the guides on hover/focus; "always" keeps them on. */
  show?: "hover" | "always";
  /** Guide colour. */
  guide?: string;
  /** Letter box colour. */
  accent?: string;
  /** How far the guides run past the text, px. */
  overhang?: number;
  className?: string;
  style?: CSSProperties;
};

type Line = { name: string; y: number; em: number };
const EASE = "cubic-bezier(0.22, 1, 0.36, 1)";

export function TypeSpecimen({ children, show = "hover", guide = "#e5484d", accent = "#e5484d", overhang = 40, className, style }: TypeSpecimenProps) {
  const wrap = useRef<HTMLSpanElement>(null);
  const base = useRef<HTMLSpanElement>(null);
  const chars = useRef<(HTMLSpanElement | null)[]>([]);
  const [lines, setLines] = useState<Line[]>([]);
  const [fontSize, setFontSize] = useState(16);
  const [hover, setHover] = useState(false);
  const [letter, setLetter] = useState<number | null>(null);
  const on = show === "always" || hover;

  const measure = useCallback(() => {
    const el = wrap.current;
    const b = base.current;
    if (!el || !b) return;
    const cs = getComputedStyle(el);
    const size = parseFloat(cs.fontSize);
    const ctx = document.createElement("canvas").getContext("2d");
    if (!ctx) return;
    ctx.font = `${cs.fontStyle} ${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
    const up = (s: string) => ctx.measureText(s).actualBoundingBoxAscent;
    const down = (s: string) => ctx.measureText(s).actualBoundingBoxDescent;
    const baseline = b.offsetTop; // a zero-height inline-block sits on the baseline
    const metrics: [string, number][] = [
      ["Ascender", up("bdfhklt")],
      ["Cap height", up("HIEFT")],
      ["x-height", up("xzvw")],
      ["Baseline", 0],
      ["Descender", -down("gjpqy")],
    ];
    setFontSize(size);
    setLines(metrics.map(([name, h]) => ({ name, y: baseline - h, em: h / size })));
  }, []);

  useEffect(() => {
    measure();
    void document.fonts?.ready.then(measure);
    const ro = new ResizeObserver(measure);
    if (wrap.current) ro.observe(wrap.current);
    return () => ro.disconnect();
  }, [measure, children]);

  const box = letter !== null ? chars.current[letter] : null;
  const top = lines[0]?.y ?? 0;
  const bottom = lines[4]?.y ?? 0;

  return (
    <span
      ref={wrap}
      tabIndex={show === "hover" ? 0 : undefined}
      aria-label={children}
      role="text"
      className={className}
      onPointerEnter={() => setHover(true)}
      onPointerLeave={() => {
        setHover(false);
        setLetter(null);
      }}
      onFocus={() => setHover(true)}
      onBlur={() => setHover(false)}
      style={{ position: "relative", display: "inline-block", whiteSpace: "nowrap", outline: "none", ...style }}
    >
      {[...children].map((ch, i) => (
        <span key={i} aria-hidden ref={(el) => void (chars.current[i] = el)} onPointerEnter={() => setLetter(i)} style={{ whiteSpace: "pre" }}>
          {ch}
        </span>
      ))}
      <span ref={base} aria-hidden style={{ display: "inline-block", width: 0, height: 0 }} />

      {/* Guides */}
      <span aria-hidden style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
        {lines.map((l, i) => (
          <span key={l.name} style={{ position: "absolute", left: -overhang, right: -overhang, top: l.y, height: 0 }}>
            <span
              style={{
                position: "absolute",
                inset: 0,
                borderTop: `1px ${l.name === "Baseline" ? "solid" : "dashed"} ${guide}`,
                transformOrigin: i % 2 ? "100% 0" : "0 0",
                transform: on ? "scaleX(1)" : "scaleX(0)",
                opacity: l.name === "Baseline" ? 0.9 : 0.6,
                transition: `transform .7s ${EASE} ${on ? i * 60 : 0}ms`,
              }}
            />
            <span
              style={{
                position: "absolute",
                // Alternate ends so labels for close lines (ascender, cap height) never collide.
                ...(i % 2 ? { right: "100%", marginRight: 10 } : { left: "100%", marginLeft: 10 }),
                top: 0,
                transform: "translateY(-50%)",
                whiteSpace: "nowrap",
                font: "500 10px/1 ui-monospace, SFMono-Regular, Menlo, monospace",
                letterSpacing: "0.08em",
                color: guide,
                opacity: on ? 1 : 0,
                transition: `opacity .4s ${on ? 250 + i * 60 : 0}ms`,
              }}
            >
              {l.name.toUpperCase()} {l.name === "Baseline" ? "0" : l.em.toFixed(2)}
              {l.name === "Baseline" ? "" : " em"}
            </span>
          </span>
        ))}

        {/* The letter under the pointer, boxed with its advance width. */}
        {box && on ? (
          <span
            style={{
              position: "absolute",
              left: box.offsetLeft,
              width: box.offsetWidth,
              top,
              height: bottom - top,
              border: `1px solid ${accent}`,
              background: `color-mix(in srgb, ${accent} 8%, transparent)`,
              transition: `left .25s ${EASE}, width .25s ${EASE}`,
            }}
          >
            <span
              style={{
                position: "absolute",
                top: "100%",
                left: "50%",
                marginTop: 8,
                transform: "translateX(-50%)",
                whiteSpace: "nowrap",
                font: "500 10px/1 ui-monospace, SFMono-Regular, Menlo, monospace",
                letterSpacing: "0.08em",
                color: accent,
              }}
            >
              {children[letter!] === " " ? "SPACE" : children[letter!]} · {(box.offsetWidth / fontSize).toFixed(3)} em
            </span>
          </span>
        ) : null}
      </span>
    </span>
  );
}
