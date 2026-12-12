/**
 * One still of the living avatar at a given time, for video, GIF and any renderer that cannot run CSS
 * animations. It reads the same tables as css.ts, and the same seed always gives the same frames.
 */
import { BRAND } from "../brand.js";
import { mouthLevel } from "./compose.js";
import { buildMarkSvg, type MarkOptions } from "./mark.js";
import { buildAvatarSvg, serializeBuiltSvg, type AvatarBaseOptions, type BuiltAvatarSvg } from "./serialize.js";
import { BLINK_GAPS, BLINK_MS, BREATHE, CATCH, GLANCE, irisOffset, MARK, MARK_TRACK, PHASES, POSES, SMILE, TALK, TRACK } from "./timeline.js";
import type { AvatarPackData, AvatarState } from "./types.js";

export interface FrameControls {
  /** Seconds since the avatar appeared. */
  time?: number;
  /** Where to look, each axis -1 to 1. Turns off the idle glance. */
  lookAt?: { x: number; y: number };
  /** 0 to 1. Without it the idle smile schedule applies. */
  smile?: number;
  /** 0 open, 1 closed. Without it blinks follow the seeded schedule. */
  blink?: number;
}

export const isControlled = (c: FrameControls) =>
  c.time !== undefined || c.lookAt !== undefined || c.smile !== undefined || c.blink !== undefined;

const clamp = (v: number, min = 0, max = 1) => Math.max(min, Math.min(max, Number.isFinite(v) ? v : 0));
const smooth = (v: number) => v * v * (3 - 2 * v);
const mod = (v: number, n: number) => ((v % n) + n) % n;
const n = (v: number) => +v.toFixed(3);

/** Interpolates [at, ...values] keyframes, easing between each pair. */
function keys(at: number, stops: readonly (readonly number[])[]): number[] {
  const next = stops.findIndex((s) => s[0] >= at);
  if (next <= 0) return stops[next === 0 ? 0 : stops.length - 1].slice(1);
  const a = stops[next - 1];
  const b = stops[next];
  const t = smooth((at - a[0]) / (b[0] - a[0] || 1));
  return a.slice(1).map((v, i) => v + (b[i + 1] - v) * t);
}

/** How closed the eyes are on the seeded schedule. */
export function blinkAt(time: number, phase: number): number {
  const gaps = BLINK_GAPS[phase % BLINK_GAPS.length];
  const total = gaps.reduce((a, b) => a + b, 0);
  const t = mod(time + PHASES[phase % PHASES.length] * 1.3, total);
  const length = BLINK_MS / 1000;
  let end = 0;
  for (const gap of gaps) {
    end += gap;
    if (t <= end && t >= end - length) return 1 - Math.abs((t - (end - length / 2)) / (length / 2));
  }
  return 0;
}

export interface AvatarPose {
  breathe: number;
  blink: number;
  gaze: [number, number];
  iris: [number, number];
  head: { x: number; y: number; rotate: number };
  brows: number;
  tilt: number;
  smile: number;
  mouth: string;
}

export function avatarPose(controls: FrameControls & { state?: AvatarState; amplitude?: number }, phase: number): AvatarPose {
  const time = controls.time ?? 0;
  const state = controls.state ?? "idle";
  const offset = PHASES[phase % PHASES.length];
  const pose = POSES[state] ?? {};
  const x = clamp(controls.lookAt?.x ?? 0, -1, 1);
  const y = clamp(controls.lookAt?.y ?? 0, -1, 1);

  let gaze: [number, number] = pose.gaze ? [pose.gaze[0], pose.gaze[1]] : [0, 0];
  if (state === "idle" && !controls.lookAt) {
    const at = (mod(time + offset * 1.1, GLANCE.seconds) / GLANCE.seconds) * 100;
    gaze = keys(at, GLANCE.stops) as [number, number];
  }

  const smileStops = [[0, 0], [SMILE.inAt, 0], [SMILE.holdFrom, 1], [SMILE.holdTo, 1], [SMILE.outAt, 0], [100, 0]];
  const scheduled = state === "idle" ? keys((mod(time + offset * 1.6, SMILE.seconds) / SMILE.seconds) * 100, smileStops)[0] : 0;
  const level = mouthLevel(controls.amplitude);
  const mouth = level !== undefined ? ["neutral", "talk1", "talk2", "talk3"][level]
    : state === "talking" ? TALK.frames[Math.floor((mod(time, TALK.seconds) / TALK.seconds) * TALK.frames.length)]
    : "neutral";

  // The thinking brows rise a little further and back, once every 3.6 seconds.
  const lift = state === "thinking" ? keys((mod(time, 3.6) / 3.6) * 100, [[0, 0], [15, 0], [45, 1], [80, 1], [100, 0]])[0] : 0;

  return {
    breathe: n((-BREATHE.lift * (1 - Math.cos((2 * Math.PI * (time + offset)) / BREATHE.seconds))) / 2),
    blink: n(clamp(controls.blink ?? blinkAt(time, phase))),
    gaze,
    iris: state === "thinking" ? [0, 0] : (irisOffset(x, y).map(n) as [number, number]),
    head: { x: n(x * TRACK.hx), y: n(y * TRACK.hy), rotate: n(x * TRACK.rot) },
    brows: n((pose.brows ?? 0) - lift),
    tilt: pose.tilt ?? 0,
    smile: n(clamp(controls.smile ?? (state === "happy" ? 1 : scheduled))),
    mouth,
  };
}

const part = (name: string) => `<g data-part="${name}">`;
const place = (markup: string, name: string, transform: string) =>
  markup.replaceAll(part(name), `<g data-part="${name}" transform="${transform}">`);
const move = (x: number, y: number) => `translate(${n(x)} ${n(y)})`;
/** Eyelids are the eyes squashed around their own middle, as in the CSS. */
const squash = (cx: number, cy: number, closed: number) =>
  `translate(${cx} ${cy}) scale(1 ${n(1 - 0.92 * closed)}) translate(${-cx} ${-cy})`;

const NUMBER = /-?\d*\.?\d+/g;

/** Every point of path `a` moved towards path `b`, or nothing when their commands differ. */
function blend(a: string, b: string, t: number): string | undefined {
  if (a.replace(NUMBER, "#").replace(/ /g, "") !== b.replace(NUMBER, "#").replace(/ /g, "")) return undefined;
  const to = b.match(NUMBER) ?? [];
  let i = 0;
  return a.replace(NUMBER, (from) => ` ${n(Number(from) + (Number(to[i++]) - Number(from)) * t)}`);
}

/**
 * A part smile as one reshaped mouth, since two half-transparent mouths read as a ghost. Returns nothing
 * when the two drawings do not correspond, as on the brand mark, which then cross-fades.
 */
function morphSmile(markup: string, smile: number): string | undefined {
  const rest = markup.match(/<g data-mouth="neutral">[\s\S]*?<\/g>/)?.[0];
  const hover = markup.match(/<g data-part="mouth-hover" opacity="0">([\s\S]*?)<\/g>/)?.[1];
  const targets = [...(hover ?? "").matchAll(/ d="([^"]*)"/g)].map((m) => m[1]);
  if (!rest || !targets.length || targets.length !== rest.split(' d="').length - 1) return undefined;
  let i = 0;
  let ok = true;
  const shaped = rest.replace(/ d="([^"]*)"/g, (whole, d: string) => {
    const next = blend(d, targets[i++], smile);
    ok &&= next !== undefined;
    return next === undefined ? whole : ` d="${next.trim()}"`;
  });
  return ok ? markup.replace(rest, shaped) : undefined;
}

function mouths(markup: string, frame: string, smile: number): string {
  const morphed = frame === "neutral" && smile > 0 ? morphSmile(markup, smile) : undefined;
  if (morphed) return mouths(morphed, frame, 0);
  return markup
    .replace(/<g data-mouth="(\w+)"(?: opacity="0")?>/g, (_, name: string) => `<g data-mouth="${name}"${name === frame ? "" : ' opacity="0"'}>`)
    .replace(part("mouth-rest"), `<g data-part="mouth-rest" opacity="${n(1 - smile)}">`)
    .replace('<g data-part="mouth-hover" opacity="0">', `<g data-part="mouth-hover" opacity="${n(smile)}">`);
}

/**
 * A blink lasts 110ms, so squashed eyes are enough for it. A frame can hold them shut, where they would
 * seem to vanish, so past three quarters closed a lash line takes over.
 */
const closedLids = (opacity: number) =>
  `<g data-part="closed" opacity="${n(opacity)}" fill="none" stroke="#241816" stroke-width="1.28" stroke-linecap="round">` +
  '<path d="M65.3 65.4Q70.5 68.6 75.6 65.4"/><path d="M84.4 65.4Q89.5 68.6 94.7 65.4"/></g>';

/** Bakes a pose into markup from composeAvatar() made without a baked state. */
export function poseAvatar(markup: string, pose: AvatarPose): string {
  let out = mouths(markup, pose.mouth, pose.smile);
  out = place(out, "bust", move(0, pose.breathe));
  out = place(out, "head", `${move(pose.head.x, pose.head.y)} rotate(${pose.head.rotate} 80 92)`);
  if (pose.tilt) out = place(out, "pose", `rotate(${pose.tilt} 80 92)`);
  out = place(out, "eyes", squash(80, 65.7, pose.blink));
  out = place(out, "gaze", move(...pose.gaze));
  out = place(out, "iris", move(...pose.iris));
  const back = -(1 - CATCH);
  out = out.replaceAll('<circle data-part="catch"', `<circle data-part="catch" transform="${move((pose.gaze[0] + pose.iris[0]) * back, (pose.gaze[1] + pose.iris[1]) * back)}"`);
  const shut = clamp((pose.blink - 0.75) / 0.25);
  if (shut) {
    out = out.replace('<g data-part="eyes" ', `<g data-part="eyes" opacity="${n(1 - shut)}" `).replace(part("brows"), closedLids(shut) + part("brows"));
  }
  return place(out, "brows", move(0, pose.brows));
}

/** A built avatar posed for one frame. No stylesheet rules apply to it, so CSS cannot fight the pose. */
export function frameAvatar(built: BuiltAvatarSvg, controls: FrameControls & { state?: AvatarState; amplitude?: number }): BuiltAvatarSvg {
  const phase = Number(built.dataAttributes[`data-${BRAND.prefix}-phase`] ?? 0);
  return {
    ...built,
    css: "",
    dataAttributes: { [`data-${BRAND.prefix}-frame`]: "" },
    innerMarkup: poseAvatar(built.innerMarkup, avatarPose(controls, phase)),
  };
}

export type AvatarFrameOptions = AvatarBaseOptions & FrameControls;

export function renderFrameFromPool(pack: AvatarPackData, options: AvatarFrameOptions = {}): string {
  // motion "auto" keeps the composed markup unbaked; the pose supplies everything.
  const built = buildAvatarSvg(pack, { ...options, motion: "auto" }, false);
  return serializeBuiltSvg(frameAvatar(built, options), options.size);
}

export type MarkFrameOptions = MarkOptions & FrameControls & {
  /** Play the arrival: scale in with a soft overshoot, open the eyes with a blink, smile once. */
  intro?: boolean;
};

/** Inner markup of the brand mark posed for one frame. */
export function frameMark(options: MarkFrameOptions = {}): { viewBox: string; innerMarkup: string } {
  const built = buildMarkSvg({ ...options, motion: "auto" });
  const time = options.time ?? 0;
  const [fx, fy] = MARK.foot;
  const x = clamp(options.lookAt?.x ?? 0, -1, 1);
  const y = clamp(options.lookAt?.y ?? 0, -1, 1);
  const t = options.intro ? clamp(time / MARK.introSeconds) * 100 : 100;

  const arrive = keys(t, [[0, 0.9], [35, 1.03], [55, 1], [100, 1]])[0];
  const wake = keys(t, [[0, 1], [22, 1], [34, 0], [40, 1], [48, 0], [100, 0]])[0];
  const hello = options.intro ? keys(t, [[0, 0], [52, 0], [62, 1], [88, 1], [100, 0]])[0] : 0;
  const squish = 1 + ((MARK.squish - 1) * (1 - Math.cos((2 * Math.PI * time) / BREATHE.seconds))) / 2;
  const smile = clamp(options.smile ?? (options.state === "happy" ? 1 : hello));
  const around = (sx: number, sy: number) => `translate(${fx} ${fy}) scale(${n(sx)} ${n(sy)}) translate(${-fx} ${-fy})`;

  let out = built.innerMarkup
    .replace(part("mouth-rest"), `<g data-part="mouth-rest" opacity="${n(1 - smile)}">`)
    .replace('<g data-part="mouth-hover" opacity="0">', `<g data-part="mouth-hover" opacity="${n(smile)}">`);
  out = place(out, "intro", around(arrive, arrive));
  out = place(out, "head", `rotate(${n(x * TRACK.rot)} ${fx} ${fy})`);
  out = place(out, "bust", around(1, squish));
  out = place(out, "eyes", squash(34.5, 21.85, clamp(Math.max(options.blink ?? (options.intro ? 0 : blinkAt(time, 0)), wake))));
  out = place(out, "gaze", move(0, 0));
  out = place(out, "iris", move(...irisOffset(x, y, MARK_TRACK)));
  return { viewBox: built.viewBox, innerMarkup: out };
}
