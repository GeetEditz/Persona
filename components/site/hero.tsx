"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Avatar } from "persona-avatars";
import { SAMPLE_NAMES } from "@/lib/site";
import { SKETCH } from "@/lib/sketch";
import { SketchFace } from "./sketch-face";
import FaceField, { type LaunchFace, type PhysicsPiece } from "./face-field";
import Mascot from "./mascot";
import PillActions from "./pill-actions";
import { BlipsAnnounce } from "./blips-announce";

const AUDIENCES = ["for team pages", "for AI assistants", "for SaaS products"];
// Sharp squares look heavy next to the round shapes, so the homepage leaves them to the library.
const SHAPES = ["circle", "squircle"] as const;
const shapeAt = (i: number) => SHAPES[i % SHAPES.length];
// The crowd is the hand-drawn set. Stepping through it in strides mixes the sheets in the pile.
const POOL: PhysicsPiece[] = SKETCH.map((_, i) => SKETCH[(i * 17 + 40) % SKETCH.length]).map((face) => ({ id: face.slug, name: face.name, shape: "squircle", sketch: face.slug }));
const PIECES = POOL.slice(0, 20);
// The headline takes turns: a living portrait, then a hand-drawn one.
const LIVING = [...SAMPLE_NAMES.slice(20), ...SAMPLE_NAMES.slice(0, 20)];
const HEADLINE: { name: string; sketch?: string }[] = LIVING.flatMap((name, i) => [{ name }, { name: SKETCH[(i * 7 + 3) % SKETCH.length].name, sketch: SKETCH[(i * 7 + 3) % SKETCH.length].slug }]);

export default function Hero() {
  const [index, setIndex] = useState(0);
  const [audience, setAudience] = useState(0);
  const [held, setHeld] = useState(false);
  const launch = useRef<LaunchFace | null>(null);
  const actions = useRef<HTMLDivElement>(null);
  const dipTimer = useRef<number | undefined>(undefined);
  const { name, sketch } = HEADLINE[index % HEADLINE.length];
  const shape = shapeAt(index);

  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = window.setInterval(() => setAudience((a) => (a + 1) % AUDIENCES.length), 2800);
    return () => window.clearInterval(id);
  }, []);

  // A new face every few seconds, unless someone is looking at this one.
  useEffect(() => {
    if (held || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = window.setTimeout(() => setIndex((i) => i + 1), 4000);
    return () => window.clearTimeout(id);
  }, [index, held]);

  useEffect(() => () => window.clearTimeout(dipTimer.current), []);

  // The buttons sink a little when a face lands on them.
  const impact = useCallback((intensity: number) => {
    const el = actions.current?.parentElement;
    if (!el) return;
    el.style.transform = `translateY(${(1.1 + intensity * 1.4).toFixed(2)}px)`;
    window.clearTimeout(dipTimer.current);
    dipTimer.current = window.setTimeout(() => (el.style.transform = ""), 75);
  }, []);

  return (
    <section className="hero">
      <div className="hero-dots" aria-hidden="true" />
      <div className="hero-copy">
        <BlipsAnnounce />
        <h1 className="headline">
          <span className="blur-in">Every name,</span>
          <span>
            <span className="blur-in" style={{ animationDelay: "0.25s" }}>a</span>{" "}
            <button
              type="button"
              className="headline-face"
              data-shape={shape}
              aria-label={`Toss ${name}'s portrait`}
              onPointerEnter={() => setHeld(true)}
              onPointerLeave={() => setHeld(false)}
              onFocus={() => setHeld(true)}
              onBlur={() => setHeld(false)}
              onClick={(e) => {
                launch.current?.({ id: name, name, shape, sketch }, e.currentTarget);
                setIndex((i) => i + 1);
              }}
            >
              <span className="headline-crop">
                {sketch ? (
                  <SketchFace key={sketch} slug={sketch} />
                ) : (
                  <Avatar key={name} name={name} size={120} shape={shape} interactive tabIndex={-1} aria-hidden />
                )}
              </span>
              <span className="headline-tag">{name} <em>Click to toss</em></span>
            </button>{" "}
            <span className="blur-in" style={{ animationDelay: "0.35s" }}>real face.</span>
          </span>
        </h1>
        <p className="hero-sub blur-in" style={{ animationDelay: "0.45s" }}>
          Professional animated SVG portraits{" "}
          <span className="rotator">
            <span key={audience}>{AUDIENCES[audience]}</span>
          </span>
        </p>
        <div className="actions-wrap blur-in" style={{ animationDelay: "0.55s" }}>
          <div className="actions-dip">
            <div ref={actions}>
              <PillActions />
            </div>
            <Mascot />
          </div>
        </div>
      </div>
      <FaceField pieces={PIECES} pool={POOL} launchRef={launch} colliderRef={actions} onColliderImpact={impact} />
    </section>
  );
}
