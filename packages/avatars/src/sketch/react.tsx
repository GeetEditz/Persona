"use client";

import { useEffect, useRef, type SVGProps } from "react";
import { trackPointer } from "../engine/tracker.js";
import { buildSketch, type SketchFace, type SketchOptions } from "./index.js";

export interface SketchAvatarProps extends Omit<SVGProps<SVGSVGElement>, "children" | "width" | "height">, SketchOptions {
  face: SketchFace;
  size?: number | string;
  /** Turns and looks toward the pointer. */
  interactive?: boolean;
  /** Accessible name. Without one the drawing is hidden from screen readers. */
  title?: string;
  nonce?: string;
}

export function SketchAvatar({ face, size = 40, interactive = false, title, tile, embedStyles, nonce, className, ...rest }: SketchAvatarProps) {
  const ref = useRef<SVGSVGElement>(null);
  useEffect(() => (interactive && ref.current ? trackPointer(ref.current) : undefined), [interactive, face]);
  const built = buildSketch(face, { tile, embedStyles }, nonce);
  return (
    <svg
      ref={ref}
      xmlns="http://www.w3.org/2000/svg"
      viewBox={built.viewBox}
      width={size}
      height={size}
      role={title ? "img" : undefined}
      aria-label={title}
      aria-hidden={title ? undefined : true}
      {...rest}
      className={className ? `${built.className} ${className}` : built.className}
      dangerouslySetInnerHTML={{ __html: built.innerMarkup }}
    />
  );
}

export default SketchAvatar;
export type { SketchEye, SketchFace } from "./index.js";
