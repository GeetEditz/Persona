"use client";

import { SketchAvatar } from "persona-avatars/sketch/react";
import { sketchFace } from "@/lib/sketch";

/** A hand-drawn character that blinks and follows the pointer. */
export function SketchFace({ slug, tile }: { slug: string; tile?: boolean }) {
  return (
    <span className="sketch-live">
      <SketchAvatar face={sketchFace(slug)} tile={tile} interactive embedStyles={false} size="100%" />
    </span>
  );
}
