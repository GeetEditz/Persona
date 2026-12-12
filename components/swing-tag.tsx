"use client";

/*
  SwingTag: a card-stock hang tag tied to a card with twisted cord. It hangs from a punched hole and moves
  like the real thing: the cord swings, the tag lags a beat behind it, and it twists slightly on the cord
  so the light slides across its face. A soft shadow falls on the card underneath. Moving the pointer
  across the card nudges it; click the tag to turn it over. Self-contained: React only.
*/

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";

export type SwingTagProps = {
  /** The card the tag hangs from. */
  children: ReactNode;
  /** Front of the tag. */
  front: ReactNode;
  /** Back of the tag, shown when turned over. */
  back?: ReactNode;
  /** Accessible description of the front, e.g. "Price: $1,480". */
  label: string;
  /** Printed along the bottom of the front as a barcode. */
  barcode?: string;
  /** Hole position from the card's top-right corner, px. */
  anchor?: { right: number; top: number };
  /** Cord length, px. */
  length?: number;
  width?: number;
  height?: number;
  /** Card stock colour. */
  paper?: string;
  ink?: string;
  cord?: string;
  /** Eyelet metal: "silver" or "brass". */
  eyelet?: "silver" | "brass";
  /** How much pointer movement swings it. */
  swing?: number;
  faceStyle?: CSSProperties;
};

const NOISE =
  "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='3' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 .09 0'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E\")";

const METAL = {
  silver: "conic-gradient(from 210deg, #9a9a98, #f4f4f2, #7d7d7b, #dcdcda, #9a9a98)",
  brass: "conic-gradient(from 210deg, #8a6a2c, #f1d48a, #6f531f, #d6b25e, #8a6a2c)",
};

const FLIP_MS = 800;
const FLIP_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

/* Progress of a CSS cubic-bezier at time t (0..1), so the shadow can follow the flip exactly. */
function bezier([x1, y1, x2, y2]: [number, number, number, number], t: number) {
  const at = (a: number, b: number, u: number) => 3 * a * u * (1 - u) ** 2 + 3 * b * u * u * (1 - u) + u ** 3;
  let lo = 0;
  let hi = 1;
  for (let i = 0; i < 24; i++) {
    const mid = (lo + hi) / 2;
    if (at(x1, x2, mid) < t) lo = mid;
    else hi = mid;
  }
  return at(y1, y2, (lo + hi) / 2);
}

function bars(text: string) {
  const out: number[] = [];
  for (const ch of text) {
    const c = ch.charCodeAt(0);
    out.push(1 + (c % 2), 1 + ((c >> 1) % 3), 1 + ((c >> 2) % 2), 1 + ((c >> 3) % 2));
  }
  return out;
}

export function SwingTag({
  children,
  front,
  back,
  label,
  barcode,
  anchor = { right: 30, top: 30 },
  length = 30,
  width = 118,
  height = 196,
  paper = "#efe9dd",
  ink = "#24211c",
  cord = "#a88a5f",
  eyelet = "silver",
  swing = 1,
  faceStyle,
}: SwingTagProps) {
  const card = useRef<HTMLDivElement>(null);
  const arm = useRef<HTMLDivElement>(null);
  const hang = useRef<HTMLDivElement>(null);
  const twist = useRef<HTMLDivElement>(null);
  const shade = useRef<HTMLDivElement>(null);
  const shadow = useRef<HTMLDivElement>(null);
  const shadowFlip = useRef<HTMLDivElement>(null);
  const firstFlip = useRef(true);
  const strands = useRef<(SVGPathElement | null)[]>([]);
  const [flipped, setFlipped] = useState(false);
  const nudge = useRef<(v: number) => void>(() => {});
  const sim = useRef({ a: 0.05, av: 0, b: 0.05, bv: 0, t: 0, tv: 0, raf: 0, last: 0, mx: NaN });

  const shape = `path("M13 0 H${width - 13} L${width} 13 V${height - 4} Q${width} ${height} ${width - 4} ${height} H4 Q0 ${height} 0 ${height - 4} V13 Z")`;

  useEffect(() => {
    const s = sim.current;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const paint = () => {
      if (arm.current) arm.current.style.transform = `rotate(${s.a}rad)`;
      if (hang.current) hang.current.style.transform = `rotate(${s.b - s.a}rad)`;
      if (twist.current) twist.current.style.transform = `rotateY(${s.t}rad)`;
      // The shadow narrows as the tag turns on its cord.
      if (shadow.current) shadow.current.style.transform = `scaleX(${Math.cos(s.t).toFixed(4)})`;
      // Light slides across the face as it twists.
      if (shade.current) {
        const l = Math.max(-1, Math.min(1, s.t * 2.2));
        shade.current.style.background = `linear-gradient(90deg, rgba(255,255,255,${(Math.max(0, l) * 0.35).toFixed(3)}), transparent 55%, rgba(0,0,0,${(Math.max(0, -l) * 0.22).toFixed(3)}))`;
      }
      // Two strands of cord through the eyelet, bowing against the swing.
      const bow = -s.av * 5;
      strands.current.forEach((p, i) => {
        const side = i ? 1 : -1;
        p?.setAttribute("d", `M${side * 1.2} 0 C ${side * 1.5 + bow} ${length * 0.4}, ${side * 3.5 + bow} ${length * 0.8}, ${side * 3.2} ${length + 2}`);
      });
    };
    const run = (now: number) => {
      const dt = Math.min(0.032, (now - s.last) / 1000);
      s.last = now;
      const prevAv = s.av;
      // Cord: a pendulum.
      s.av += (-24 * Math.sin(s.a) - 1.3 * s.av) * dt;
      s.a += s.av * dt;
      if (Math.abs(s.a) > 0.75) {
        s.a = Math.sign(s.a) * 0.75;
        s.av *= -0.35;
      }
      // Tag: hangs from the cord's end and lags behind it.
      s.bv += (70 * (s.a * 0.8 - s.b) - 6.5 * s.bv) * dt;
      s.b += s.bv * dt;
      // Twist on the cord, set going by changes in swing.
      s.tv += (-26 * s.t - 2 * s.tv) * dt + (s.av - prevAv) * 0.22;
      s.t = Math.max(-0.55, Math.min(0.55, s.t + s.tv * dt));
      paint();
      const still = [s.a, s.av, s.b - s.a * 0.8, s.bv, s.t, s.tv].every((v) => Math.abs(v) < 0.0015);
      s.raf = still ? 0 : requestAnimationFrame(run);
    };
    const kick = (v: number) => {
      if (reduced) return;
      s.av += v;
      if (!s.raf) {
        s.last = performance.now();
        s.raf = requestAnimationFrame(run);
      }
    };
    const el = card.current;
    const onMove = (e: PointerEvent) => {
      if (!Number.isNaN(s.mx)) kick(-Math.max(-24, Math.min(24, e.clientX - s.mx)) * 0.022 * swing);
      s.mx = e.clientX;
    };
    const onEnter = () => kick((Math.random() > 0.5 ? 1 : -1) * 0.35 * swing);
    const onLeave = () => (s.mx = NaN);
    paint();
    nudge.current = kick;
    kick(0.25);
    el?.addEventListener("pointermove", onMove);
    el?.addEventListener("pointerenter", onEnter);
    el?.addEventListener("pointerleave", onLeave);
    return () => {
      cancelAnimationFrame(s.raf);
      el?.removeEventListener("pointermove", onMove);
      el?.removeEventListener("pointerenter", onEnter);
      el?.removeEventListener("pointerleave", onLeave);
    };
  }, [length, swing]);

  // When the tag turns over, its shadow narrows to a line and widens again, in step with the flip.
  useEffect(() => {
    if (firstFlip.current) {
      firstFlip.current = false;
      return;
    }
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const frames = Array.from({ length: 31 }, (_, i) => {
      const angle = bezier(FLIP_EASE, i / 30) * Math.PI;
      return { transform: `scaleX(${Math.max(0.02, Math.abs(Math.cos(angle))).toFixed(4)})` };
    });
    shadowFlip.current?.animate(frames, { duration: reduced ? 0 : FLIP_MS, easing: "linear" });
  }, [flipped]);

  const face: CSSProperties = {
    position: "absolute",
    inset: 0,
    clipPath: shape,
    backfaceVisibility: "hidden",
    WebkitBackfaceVisibility: "hidden",
    background: `${NOISE}, linear-gradient(180deg, rgba(255,255,255,.35), rgba(0,0,0,.04)), ${paper}`,
    color: ink,
    boxShadow: "inset 0 0 0 1px rgba(0,0,0,.07), inset 0 -10px 16px -14px rgba(0,0,0,.25)",
    padding: "38px 12px 12px",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    textAlign: "center",
    ...faceStyle,
  };
  const ring = (
    <span aria-hidden style={{ position: "absolute", top: 9, left: "50%", width: 15, height: 15, marginLeft: -7.5, borderRadius: 99, background: METAL[eyelet], boxShadow: "0 1px 1.5px rgba(0,0,0,.35), inset 0 0 0 .5px rgba(0,0,0,.25)" }}>
      <span style={{ position: "absolute", inset: 4, borderRadius: 99, background: "#1d1b18", boxShadow: "inset 0 1px 2px rgba(0,0,0,.8)" }} />
    </span>
  );

  return (
    <div ref={card} style={{ position: "relative", display: "inline-block" }}>
      {children}
      <span aria-hidden style={{ position: "absolute", right: anchor.right - 4, top: anchor.top - 4, width: 8, height: 8, borderRadius: 99, background: "rgba(0,0,0,.28)", boxShadow: "inset 0 1px 2px rgba(0,0,0,.5), 0 .5px 0 rgba(255,255,255,.4)" }} />
      <div style={{ position: "absolute", right: anchor.right, top: anchor.top, width: 0, height: 0, zIndex: 2 }}>
        <div ref={arm} style={{ position: "absolute", left: 0, top: 0, transformOrigin: "0 0" }}>
          <svg aria-hidden width="24" height={length + 8} viewBox={`-12 0 24 ${length + 8}`} style={{ position: "absolute", left: -12, top: 0, overflow: "visible" }}>
            {[0, 1].map((i) => (
              <g key={i}>
                <path ref={(el) => void (strands.current[i] = el)} stroke={cord} strokeWidth="1.5" fill="none" strokeLinecap="round" />
              </g>
            ))}
            <ellipse cx="0" cy="1" rx="2.6" ry="1.8" fill={cord} />
          </svg>
          <div ref={hang} style={{ position: "absolute", left: 0, top: length, transformOrigin: "0 0" }}>
            {/* Shadow on the card underneath. */}
            {/* Shadow on the card underneath: a soft cast shadow and a tight contact shadow. The blur sits on a
                wrapper so the clip doesn't cut it off at the tag's edge. */}
            <div ref={shadow} aria-hidden style={{ position: "absolute", left: -width / 2, top: -16, width, height, transformOrigin: "50% 0", pointerEvents: "none" }}>
              <div ref={shadowFlip} style={{ position: "absolute", inset: 0, transformOrigin: "50% 0" }}>
                <div style={{ position: "absolute", inset: 0, transform: "translate(4px, 10px)", filter: "blur(9px)", opacity: 0.2 }}>
                  <div style={{ position: "absolute", inset: 0, clipPath: shape, background: "#000" }} />
                </div>
                <div style={{ position: "absolute", inset: 0, transform: "translate(1px, 2px)", filter: "blur(2px)", opacity: 0.16 }}>
                  <div style={{ position: "absolute", inset: 0, clipPath: shape, background: "#000" }} />
                </div>
              </div>
            </div>
            <div style={{ position: "absolute", left: -width / 2, top: -16, width, height, perspective: 500 }}>
              <div ref={twist} style={{ position: "absolute", inset: 0, transformStyle: "preserve-3d", transformOrigin: "50% 0" }}>
                <button
                  type="button"
                  aria-pressed={back ? flipped : undefined}
                  aria-label={back ? `${label}. ${flipped ? "Show the front" : "Turn the tag over"}` : label}
                  // With nothing on the back, a click just sets it swinging.
                  onClick={() => (back ? setFlipped((f) => !f) : nudge.current(0.6 * swing))}
                  style={{
                    position: "absolute",
                    inset: 0,
                    padding: 0,
                    border: 0,
                    background: "none",
                    font: "inherit",
                    cursor: "pointer",
                    transformStyle: "preserve-3d",
                    transition: `transform ${FLIP_MS}ms cubic-bezier(${FLIP_EASE.join(",")})`,
                    transform: flipped ? "rotateY(180deg)" : "none",
                  }}
                >
                  <span style={face}>
                    {ring}
                    {front}
                    {barcode ? (
                      <span aria-hidden style={{ marginTop: "auto", display: "grid", justifyItems: "center", gap: 3 }}>
                        <span style={{ display: "flex", height: 26 }}>
                          {bars(barcode).map((w, k) => (
                            <span key={k} style={{ width: w * 1.1, background: k % 2 ? "transparent" : ink }} />
                          ))}
                        </span>
                        <span style={{ font: "500 7.5px/1 ui-monospace, monospace", letterSpacing: "0.18em" }}>{barcode}</span>
                      </span>
                    ) : null}
                    <span ref={shade} aria-hidden style={{ position: "absolute", inset: 0, pointerEvents: "none" }} />
                  </span>
                  <span style={{ ...face, transform: "rotateY(180deg)" }} aria-hidden={!flipped}>
                    {ring}
                    {back}
                  </span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
