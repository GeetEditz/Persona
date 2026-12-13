import { renderSketchSvg as draw, type SketchFace } from "persona-avatars/sketch";
import eyes from "./sketch-eyes.json";
import list from "./sketch-list.json";

/**
 * Hand-drawn characters, cut from the sticker sheets by scripts/slice-sketch.mjs, with eyes found by
 * scripts/find-eyes.mjs. The package inlines each picture; the site serves them from public/ instead.
 */
export const SKETCH = list.map(({ slug, name }) => ({ slug, name, image: `/sketch/${slug}.webp` }));

const EYES: Record<string, SketchFace["eyes"]> = eyes;

export const sketchFace = (slug: string): SketchFace => ({ slug, name: slug, image: `/sketch/cut/${slug}.webp`, eyes: EYES[slug] ?? [] });

/** The styles come from persona-avatars/styles.css, loaded in the layout. */
export const renderSketchSvg = (slug: string) => draw(sketchFace(slug), { embedStyles: false });
