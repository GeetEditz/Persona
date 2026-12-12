import { BRAND } from "../brand.js";
import type { ResolvedAvatar } from "./resolve.js";
import { POSES } from "./timeline.js";
import type { AvatarPackData, AvatarState } from "./types.js";

export type MouthFrame = "neutral" | "smile" | "talk1" | "talk2" | "talk3";
const MOUTH_FRAMES: readonly MouthFrame[] = ["neutral", "smile", "talk1", "talk2", "talk3"];
const LEVEL_FRAMES: readonly MouthFrame[] = ["neutral", "talk1", "talk2", "talk3"];

/** Lip-sync amplitude (0-1) to a mouth level 0-3. */
export function mouthLevel(amplitude: number | undefined): number | undefined {
  if (amplitude === undefined || !Number.isFinite(amplitude)) return undefined;
  return amplitude < 0.08 ? 0 : amplitude < 0.35 ? 1 : amplitude < 0.65 ? 2 : 3;
}

export interface ComposeOptions {
  uid: string;
  /**
   * Write the state into attributes, for output that will be viewed without CSS. With CSS the markup
   * is the same for every state, so switching state transitions instead of rebuilding the DOM.
   */
  bake?: { state: AvatarState; level?: number };
}

export function composeAvatar(pack: AvatarPackData, resolved: ResolvedAvatar, { uid, bake }: ComposeOptions): string {
  const { recipe, tokens, shape } = resolved;
  const part = (slot: string, id: string, layer: string) => pack.parts[slot]?.[id]?.[layer] ?? "";
  const pose = bake ? POSES[bake.state] : undefined;

  const frame: MouthFrame = !bake ? "neutral"
    : bake.level !== undefined ? LEVEL_FRAMES[bake.level]
    : bake.state === "happy" ? "smile"
    : bake.state === "talking" ? "talk2"
    : "neutral";
  let mouth = part("mouth", recipe.mouth, "mouth");
  const smile = mouth.match(/<g data-mouth="smile">([\s\S]*?)<\/g>/)?.[1] ?? "";
  for (const name of MOUTH_FRAMES) {
    if (name !== frame) mouth = mouth.replace(`<g data-mouth="${name}">`, `<g data-mouth="${name}" opacity="0">`);
  }

  let eyes = part("eyes", recipe.eyes, "eyes");
  if (pose?.gaze) eyes = eyes.replaceAll('<g data-part="gaze">', `<g data-part="gaze" transform="translate(${pose.gaze[0]} ${pose.gaze[1]})">`);
  let brows = part("brows", recipe.brows, "brows");
  if (pose?.brows) brows = brows.replace('<g data-part="brows">', `<g data-part="brows" transform="translate(0 ${pose.brows})">`);

  // A tie only makes sense with a blazer and open shirt collar.
  const tie = recipe.outfit === "blazer" ? part("tie", recipe.tie, "tie") : "";

  const headBack = part("hair", recipe.hair, "hair-back");
  const headFront =
    part("hair", recipe.hair, "hair-drape") +
    part("base", "standard", "ears") +
    part("face", recipe.face, "face") +
    part("mark", recipe.mark, "mark") +
    part("nose", recipe.nose, "nose") +
    part("beard", recipe.beard, "beard") +
    `<g data-part="mouth-rest">${mouth}</g><g data-part="mouth-hover" opacity="0">${smile}</g>` +
    part("eyes", recipe.eyes, "lids") +
    eyes +
    brows +
    part("glasses", recipe.glasses, "glasses") +
    part("hair", recipe.hair, "hair-front") +
    part("earrings", recipe.earrings, "earrings");

  const tilt = pose?.tilt ? ` transform="rotate(${pose.tilt} 80 92)"` : "";
  const head = (inner: string) => `<g data-part="head"><g data-part="pose"${tilt}>${inner}</g></g>`;

  const art =
    head(headBack) +
    part("outfit", recipe.outfit, "body") +
    part("base", "standard", "neck") +
    part("outfit", recipe.outfit, "collar") +
    tie +
    part("outfit", recipe.outfit, "lapel") +
    head(headFront);

  const boxed = shape === "squircle" || shape === "square";
  const radius = shape === "squircle" ? 38 : 0;
  const clip = boxed ? `<rect width="160" height="160" rx="${radius}"/>` : `<circle cx="80" cy="80" r="80"/>`;
  const ring = boxed
    ? `<rect x="7" y="7" width="146" height="146" rx="${Math.max(0, radius - 7)}"`
    : `<circle cx="80" cy="80" r="72"`;
  const frameId = `${uid}-frame`;

  const markup =
    `<defs><clipPath id="${frameId}">${clip}</clipPath></defs><g clip-path="url(#${frameId})">` +
    `<rect width="160" height="160" fill="__t:bg__"/>${ring} fill="none" stroke="#FFFFFF" stroke-opacity="0.45" stroke-width="2"/>` +
    `<g data-part="lift"><g data-part="bust">${art}</g></g></g>`;

  return markup
    .replace(/__t:(\w+)__/g, (_, name: string) => {
      const value = tokens[name];
      if (!value) throw new Error(`${BRAND.name}: no colour for token "${name}".`);
      return value;
    })
    .replaceAll("__uid__", uid);
}
