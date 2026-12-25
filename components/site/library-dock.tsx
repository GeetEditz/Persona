"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { PALETTES, type AvatarShape, type PaletteName } from "persona-avatars";
import "./dock.css";

export const SHAPES: AvatarShape[] = ["auto", "circle", "squircle", "square"];
export type Palette = PaletteName | "default";

const PALETTE_KEYS: Palette[] = ["default", ...(Object.keys(PALETTES) as PaletteName[])];
const DEFAULT_DOTS = ["#D9E2EB", "#EADFCD", "#D5E0D4"];
const dotsOf = (key: Palette) => (key === "default" ? DEFAULT_DOTS : PALETTES[key].slice(0, 3));

function ShapeGlyph({ shape }: { shape: AvatarShape }) {
  return (
    <svg viewBox="0 0 16 16" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
      {shape === "auto" && <><circle cx="8" cy="8" r="6" strokeDasharray="3 2" /><circle cx="8" cy="8" r="1.6" fill="currentColor" stroke="none" /></>}
      {shape === "circle" && <circle cx="8" cy="8" r="6" />}
      {shape === "squircle" && <rect x="2" y="2" width="12" height="12" rx="4" />}
      {shape === "square" && <rect x="2.5" y="2.5" width="11" height="11" rx="1" />}
    </svg>
  );
}

function Dots({ of }: { of: Palette }) {
  return <span className="dots" aria-hidden="true">{dotsOf(of).map((color) => <i key={color} style={{ background: color }} />)}</span>;
}

interface Props {
  shape: AvatarShape;
  palette: Palette;
  onShape: (shape: AvatarShape) => void;
  onPalette: (palette: Palette) => void;
}

export default function LibraryDock({ shape, palette, onShape, onPalette }: Props) {
  const [open, setOpen] = useState(false);
  // Small at the top of the page; full size once the visitor scrolls, points at it or tabs into it.
  const [scrolled, setScrolled] = useState(false);
  const [engaged, setEngaged] = useState(false);
  const compact = !scrolled && !engaged && !open;

  useEffect(() => {
    const update = () => setScrolled(scrollY > 120);
    update();
    addEventListener("scroll", update, { passive: true });
    return () => removeEventListener("scroll", update);
  }, []);
  const menu = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);

  // Escape or a press outside closes the palette menu.
  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      setOpen(false);
      trigger.current?.focus();
    };
    const onDown = (event: PointerEvent) => {
      if (!menu.current?.contains(event.target as Node)) setOpen(false);
    };
    addEventListener("keydown", onKey);
    addEventListener("pointerdown", onDown);
    return () => {
      removeEventListener("keydown", onKey);
      removeEventListener("pointerdown", onDown);
    };
  }, [open]);

  return (
    <div
      className="dock"
      data-compact={compact ? "" : undefined}
      onPointerEnter={(e) => e.pointerType === "mouse" && setEngaged(true)}
      onPointerLeave={(e) => e.pointerType === "mouse" && setEngaged(false)}
      onFocus={() => setEngaged(true)}
      onBlur={(e) => !e.currentTarget.contains(e.relatedTarget) && setEngaged(false)}
    >
      <div className="dock-pill">
        <span className="dock-label" aria-hidden="true">{shape}</span>
        <div className="dock-switch" role="group" aria-label="Avatar shape" style={{ "--i": compact ? 0 : SHAPES.indexOf(shape) } as CSSProperties}>
          <span className="dock-thumb" aria-hidden="true" />
          {SHAPES.map((option) => (
            <button key={option} type="button" aria-pressed={shape === option} aria-label={option} title={option} onClick={() => onShape(option)}>
              <ShapeGlyph shape={option} />
            </button>
          ))}
        </div>
      </div>

      <div className="dock-pill" ref={menu}>
        {open && (
          <div className="dock-menu" role="group" aria-label="Colour palette">
            {PALETTE_KEYS.map((key) => (
              <button key={key} type="button" aria-pressed={palette === key} onClick={() => { onPalette(key); setOpen(false); trigger.current?.focus(); }}>
                <Dots of={key} />
                {key}
              </button>
            ))}
          </div>
        )}
        <button ref={trigger} type="button" className="dock-palette" aria-expanded={open} aria-label={`Colour palette: ${palette}`} onClick={() => setOpen((o) => !o)}>
          <Dots of={palette} />
          <span className="dock-name">{palette}</span>
          <svg viewBox="0 0 12 12" width="11" height="11" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="m2.5 7.5 3.5-3.5 3.5 3.5" />
          </svg>
        </button>
      </div>
    </div>
  );
}
