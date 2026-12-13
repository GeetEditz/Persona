"use client";

import { useEffect, useRef } from "react";
import { trackPointer } from "persona-avatars";
import { renderSketchSvg } from "@/lib/sketch";

/** A hand-drawn character that blinks and follows the pointer. */
export function SketchFace({ slug, tile }: { slug: string; tile?: boolean }) {
  const host = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const svg = host.current?.querySelector("svg");
    return svg ? trackPointer(svg) : undefined;
  }, [slug]);
  return <span ref={host} className="sketch-live" dangerouslySetInnerHTML={{ __html: renderSketchSvg(slug, { tile }) }} />;
}
