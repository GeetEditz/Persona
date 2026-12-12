"use client";

/*
  Aura: the screen lights up around its edge, the way a voice assistant shows it's listening. Soft colour
  pools along the edges and drifts slowly around them, brightest at the very edge and fading inward, with
  rounded corners on the inside. Turning it on sweeps it in with a flare and a short chime; turning it off
  fades it out with a softer one. Self-contained: React only (the chime is made with Web Audio, no file).
*/

import { useEffect, useRef, type CSSProperties } from "react";

export type AuraProps = {
  /** On or off. It sweeps in and fades out either way. */
  active: boolean;
  colors?: string[];
  /** How far the glow reaches in from the edge, px. */
  spread?: number;
  /** Turns of the colour around the screen per second. */
  speed?: number;
  /** Play a chime when it turns on and off. */
  sound?: boolean;
  /** Chime volume, 0 to 1. */
  volume?: number;
  /** Stacking order of the overlay. */
  zIndex?: number;
  style?: CSSProperties;
};

const DEFAULT = ["#3b6cff", "#7b4dff", "#c13dff", "#ff3d6e", "#ff7a2f", "#ffb340", "#ff3d6e", "#7b4dff"];

let audio: AudioContext | null = null;

/* The chime: a soft rising three-note figure for "on", a falling pair for "off". Browsers only allow sound
   after the person has interacted with the page, so trigger it from a click. */
export function auraChime(kind: "on" | "off" = "on", volume = 0.18) {
  if (typeof window === "undefined") return;
  const Ctx = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctx) return;
  audio ??= new Ctx();
  const ac = audio;
  void ac.resume();
  const t0 = ac.currentTime + 0.01;
  const out = ac.createGain();
  out.gain.value = volume;
  out.connect(ac.destination);
  const notes = kind === "on" ? [523.25, 783.99, 1046.5] : [783.99, 523.25];
  notes.forEach((f, i) => {
    const t = t0 + i * (kind === "on" ? 0.085 : 0.11);
    for (const [type, mult, level] of [
      ["sine", 1, 1],
      ["triangle", 2, 0.12],
    ] as const) {
      const o = ac.createOscillator();
      const g = ac.createGain();
      o.type = type;
      o.frequency.setValueAtTime(f * mult, t);
      if (kind === "on") o.frequency.exponentialRampToValueAtTime(f * mult * 1.012, t + 0.4);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(level * (i === notes.length - 1 ? 0.8 : 0.55), t + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, t + (kind === "on" ? 0.9 : 0.5));
      o.connect(g).connect(out);
      o.start(t);
      o.stop(t + 1);
    }
  });
}

export function Aura({ active, colors = DEFAULT, spread = 60, speed = 0.14, sound = true, volume = 0.18, zIndex = 50, style }: AuraProps) {
  const root = useRef<HTMLDivElement>(null);
  const was = useRef(active);

  // Turn the colour slowly around the edge, only while it's on.
  useEffect(() => {
    const el = root.current;
    if (!el || !active || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let raf = 0;
    let last = performance.now();
    let a = parseFloat(el.style.getPropertyValue("--aura-a")) || 0;
    const tick = (now: number) => {
      a = (a + ((now - last) / 1000) * speed * 360) % 360;
      last = now;
      el.style.setProperty("--aura-a", `${a.toFixed(2)}deg`);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [active, speed]);

  // Waking up: the glow sweeps in from past the edge and flares once before it settles.
  useEffect(() => {
    const el = root.current;
    if (!el || active === was.current) return;
    was.current = active;
    if (sound) auraChime(active ? "on" : "off", volume);
    if (!active || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    el.animate(
      [
        { transform: "scale(1.06)", filter: "brightness(1.8)", opacity: 0 },
        { transform: "scale(0.995)", filter: "brightness(1.4)", opacity: 1, offset: 0.55 },
        { transform: "none", filter: "brightness(1)", opacity: 1 },
      ],
      { duration: 900, easing: "cubic-bezier(0.22, 1, 0.36, 1)" },
    );
  }, [active, sound, volume]);

  const w = spread;
  const paint = `conic-gradient(from var(--aura-a, 0deg), ${[...colors, colors[0]].join(", ")})`;
  // Each layer is a band of colour that starts past the screen edge, so after blurring it's brightest at
  // the edge and fades inward. The blur sits on a wrapper: blurring the masked band itself would be cut
  // off by the mask, leaving a hard line.
  const layer = (blur: number, opacity: number, inset: number, band: number, corner: number) => (
    <div style={{ position: "absolute", inset: 0, filter: `blur(${blur}px)`, opacity }}>
      <div
        style={{
          position: "absolute",
          inset: -inset,
          borderRadius: corner,
          padding: band,
          background: paint,
          WebkitMask: "linear-gradient(#000 0 0) content-box exclude, linear-gradient(#000 0 0)",
          mask: "linear-gradient(#000 0 0) content-box exclude, linear-gradient(#000 0 0)",
          filter: "saturate(1.25)",
        }}
      />
    </div>
  );

  return (
    <div
      ref={root}
      aria-hidden
      style={{
        position: "fixed",
        inset: 0,
        zIndex,
        pointerEvents: "none",
        overflow: "hidden",
        opacity: active ? 1 : 0,
        transition: "opacity .7s ease",
        ...style,
      }}
    >
      {layer(w * 0.5, 0.9, w, w * 1.3, w * 2.3 + 44)}
      {layer(w * 0.14, 0.75, w * 0.25, w * 0.38, w * 0.63 + 44)}
    </div>
  );
}
