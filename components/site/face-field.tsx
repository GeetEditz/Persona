"use client";

// Faces that fall, pile up, and can be thrown. Press or drag on empty space to drop more.
import { useEffect, useRef, type RefObject } from "react";
import type { LaunchFace, PhysicsPiece } from "@/lib/physics-simulation";
import "persona-avatars/styles.css";
import "persona-avatars/styles/gems.css";
import "persona-avatars/styles/blooms.css";
import "persona-avatars/styles/planets.css";
import "persona-avatars/styles/moods.css";
import "persona-avatars/styles/doodles.css";
import "./face-field.css";

export type { LaunchFace, PhysicsPiece };

interface Props {
  pieces: PhysicsPiece[];
  pool: PhysicsPiece[];
  launchRef: RefObject<LaunchFace | null>;
  colliderRef: RefObject<HTMLElement | null>;
  onColliderImpact: (intensity: number) => void;
}

export default function FaceField({ pieces, pool, launchRef, colliderRef, onColliderImpact }: Props) {
  const stage = useRef<HTMLDivElement>(null);
  const impact = useRef(onColliderImpact);
  const direction = useRef<-1 | 1>(-1);

  useEffect(() => {
    impact.current = onColliderImpact;
  }, [onColliderImpact]);

  useEffect(() => {
    const el = stage.current;
    if (!el) return;
    let disposed = false;
    let teardown: (() => void) | undefined;
    const mountTime = performance.now();
    Promise.all([import("matter-js"), import("@/lib/physics-simulation")]).then(([{ default: Matter }, simulation]) => {
      if (disposed) return;
      teardown = simulation.createPhysicsSimulation(Matter, {
        stage: el, pieces, pool, launchRef, colliderRef,
        impactCallbackRef: impact, nextLaunchDirRef: direction, entranceDelayMs: 380, mountTime,
      });
    });
    return () => {
      disposed = true;
      teardown?.();
    };
  }, [pieces, pool, launchRef, colliderRef]);

  return (
    <div className="physics-field" ref={stage} role="group" aria-label="Draggable avatars">
      {pieces.map((piece, index) => (
        <button key={piece.id} type="button" className={`field-piece slot-${index}`} aria-label={`Toss ${piece.name}`}>
          <span className="piece-art" />
        </button>
      ))}
    </div>
  );
}
