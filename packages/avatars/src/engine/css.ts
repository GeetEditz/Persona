import { BRAND } from "../brand.js";
import { BLINK_GAPS, BLINK_MS, BREATHE, GLANCE, GLINT, PHASES, POSES, SMILE, TALK } from "./timeline.js";
import type { AvatarMotion, AvatarState } from "./types.js";

const P = BRAND.prefix;
const ROOT = `[data-${P}]`;
const attr = (name: string, value?: string) => (value === undefined ? `[data-${P}-${name}]` : `[data-${P}-${name}="${value}"]`);
const part = (name: string) => `[data-part="${name}"]`;
const mouth = (name: string) => `[data-mouth="${name}"]`;
const SPRING = "cubic-bezier(.34,1.56,.64,1)";
const pct = (value: number) => `${+value.toFixed(3)}%`;
const loopSeconds = (gaps: readonly number[]) => +gaps.reduce((a, b) => a + b, 0).toFixed(2);

function keyframes(): string {
  const blinks = BLINK_GAPS.map((gaps, i) => {
    const total = loopSeconds(gaps);
    const half = (BLINK_MS / 2000 / total) * 100;
    let at = 0;
    let frames = "0%{transform:scaleY(1)}";
    for (const gap of gaps) {
      at += gap;
      const end = Math.min(100, (at / total) * 100);
      frames += `${pct(end - 2 * half)}{transform:scaleY(1)}${pct(end - half)}{transform:scaleY(.08)}${pct(end)}{transform:scaleY(1)}`;
    }
    return `@keyframes ${P}-blink-${i}{${frames}}`;
  }).join("");

  const glance = GLANCE.stops.map(([at, x, y]) => `${at}%{transform:translate(${x}px,${y}px)}`).join("");

  const slot = 100 / TALK.frames.length;
  // With step-end timing each keyframe holds until the next one.
  const talk = [...new Set(TALK.frames)]
    .map((name) => `@keyframes ${P}-talk-${name}{${TALK.frames.map((frame, i) => `${pct(i * slot)}{opacity:${frame === name ? 1 : 0}}`).join("")}}`)
    .join("");

  return (
    blinks +
    talk +
    `@keyframes ${P}-breathe{0%,100%{transform:translateY(0)}50%{transform:translateY(-${BREATHE.lift}px)}}` +
    `@keyframes ${P}-glance{${glance}}` +
    `@keyframes ${P}-smile-in{0%,${SMILE.inAt}%{opacity:0}${SMILE.holdFrom}%,${SMILE.holdTo}%{opacity:1}${SMILE.outAt}%,100%{opacity:0}}` +
    `@keyframes ${P}-smile-out{0%,${SMILE.inAt}%{opacity:1}${SMILE.holdFrom}%,${SMILE.holdTo}%{opacity:0}${SMILE.outAt}%,100%{opacity:1}}` +
    `@keyframes ${P}-glint{0%{opacity:1;transform:translateX(0)}${GLINT.sweepTo}%{opacity:1;transform:translateX(${GLINT.travel}px)}${GLINT.sweepTo + 0.1}%,100%{opacity:0;transform:translateX(0)}}` +
    `@keyframes ${P}-think{0%,15%,100%{transform:translateY(0)}45%,80%{transform:translateY(${POSES.thinking.brows! - 1}px)}}` +
    `@keyframes ${P}-nod{0%,100%{translate:0 0}30%{translate:0 3.2px}55%{translate:0 -.6px}75%{translate:0 1.2px}}`
  );
}

/** Looping animations for roots matched by `s`. */
function loops(s: string): string {
  const inState = (state: AvatarState) => `${s}${attr("state", state)}`;
  const idle = inState("idle");
  const delay = (factor: number) => `animation-delay:calc(var(--${P}-phase,0s) * -${factor})`;
  return (
    `${s} ${part("bust")}{animation:${P}-breathe ${BREATHE.seconds}s ease-in-out infinite;${delay(1)}}` +
    `${s} ${part("eyes")}{animation:var(--${P}-blink,${P}-blink-0 11.4s) linear infinite;${delay(1.3)}}` +
    `${s} ${part("glint")}{animation:${P}-glint ${GLINT.seconds}s ease-in-out infinite;${delay(0.7)}}` +
    `${idle} ${part("gaze")}{animation:${P}-glance ${GLANCE.seconds}s ease-in-out infinite;${delay(1.1)}}` +
    `${idle}:not(${attr("mouth")}) ${mouth("smile")}{animation:${P}-smile-in ${SMILE.seconds}s ease-in-out infinite;${delay(1.6)}}` +
    `${idle}:not(${attr("mouth")}) ${mouth("neutral")}{animation:${P}-smile-out ${SMILE.seconds}s ease-in-out infinite;${delay(1.6)}}` +
    [...new Set(TALK.frames)]
      .map((name) => `${inState("talking")}:not(${attr("mouth")}) ${mouth(name)}{animation:${P}-talk-${name} ${TALK.seconds}s step-end infinite}`)
      .join("") +
    `${inState("thinking")} ${part("brows")}{animation:${P}-think 3.6s ease-in-out infinite}` +
    // While the pointer is being followed, the idle glance would fight it.
    `${s}${attr("tracking")} ${part("gaze")}{animation:none}`
  );
}

/** Hover, focus and click reactions. */
function reactions(s: string): string {
  const hot = `${s}:is(:hover,:focus-visible)`;
  const calm = `${hot}:is(${attr("state", "idle")},${attr("state", "listening")}):not(${attr("mouth")})`;
  return (
    `${s} ${part("lift")},${s} ${part("brows")}{transition:translate .45s ${SPRING},transform .35s ease}` +
    `${hot} ${part("lift")}{translate:0 -2px}` +
    `${hot} ${part("brows")}{translate:0 -2.5px}` +
    `${s} ${part("mouth-rest")},${s} ${part("mouth-hover")}{transition:opacity .25s ease}` +
    `${calm} ${part("mouth-rest")}{opacity:0}` +
    `${calm} ${part("mouth-hover")}{opacity:1}` +
    `${s}${attr("pop")} ${part("head")}{animation:${P}-nod .6s cubic-bezier(.3,0,.2,1)}`
  );
}

/** Static appearance of each state. Applies even with motion off or reduced. */
function poses(): string {
  const inState = (state: AvatarState) => `${ROOT}${attr("state", state)}`;
  let css = "";
  for (const state of ["thinking", "listening"] as const) {
    const pose = POSES[state];
    if (pose.gaze) css += `${inState(state)} ${part("gaze")}{transform:translate(${pose.gaze[0]}px,${pose.gaze[1]}px)}`;
    if (pose.brows) css += `${inState(state)} ${part("brows")}{transform:translateY(${pose.brows}px)}`;
    if (pose.tilt) css += `${inState(state)} ${part("pose")}{transform:translate(80px,92px) rotate(${pose.tilt}deg) translate(-80px,-92px)}`;
  }
  css += `${inState("happy")} ${mouth("neutral")}{opacity:0}${inState("happy")} ${mouth("smile")}{opacity:1}`;
  css += `${inState("talking")} ${mouth("neutral")}{opacity:0}${inState("talking")} ${mouth("talk2")}{opacity:1}`;
  // Lip-sync: an explicit mouth level wins over the state.
  ["neutral", "talk1", "talk2", "talk3"].forEach((frame, level) => {
    const s = `${ROOT}${attr("state")}${attr("mouth", String(level))}`;
    css += `${s} [data-mouth]{opacity:0}${s} ${mouth(frame)}{opacity:1}`;
  });
  return css;
}

export interface AvatarStylesheetOptions {
  motions?: readonly AvatarMotion[];
}

export function buildAvatarStylesheet({ motions = ["auto", "hover", "always"] }: AvatarStylesheetOptions = {}): string {
  let css =
    `${ROOT}{display:inline-block;vertical-align:middle;flex-shrink:0}` +
    `${ROOT}:focus-visible{outline:2px solid currentColor;outline-offset:3px;border-radius:50%}` +
    `${ROOT}${attr("interactive")}{cursor:pointer}` +
    `img${ROOT}{object-fit:cover;border-radius:50%}img${ROOT}${attr("shape", "squircle")}{border-radius:24%}img${ROOT}${attr("shape", "square")}{border-radius:0}` +
    `${ROOT} ${part("eyes")}{transform-box:fill-box;transform-origin:center}` +
    `${ROOT} ${part("head")}{transform-origin:80px 92px;rotate:var(--${P}-rot,0deg);translate:var(--${P}-hx,0px) var(--${P}-hy,0px)}` +
    `${ROOT} ${part("iris")}{transform:translate(var(--${P}-ix,0px),var(--${P}-iy,0px))}` +
    `${ROOT}${attr("state", "thinking")} ${part("iris")}{transform:none}` +
    PHASES.map((seconds, i) => {
      const loop = i % BLINK_GAPS.length;
      return `${ROOT}${attr("phase", String(i))}{--${P}-phase:${seconds}s;--${P}-blink:${P}-blink-${loop} ${loopSeconds(BLINK_GAPS[loop])}s}`;
    }).join("") +
    poses();

  const auto = motions.includes("auto");
  const hover = motions.includes("hover");
  const always = motions.includes("always");
  if (!auto && !hover && !always) return css;

  const transitions = (s: string) =>
    `${s} [data-mouth]{transition:opacity .25s ease}${s} ${part("gaze")},${s} ${part("pose")}{transition:transform .35s ease}`;

  if (auto || hover) {
    const looping = [auto && attr("motion", "auto"), hover && `${attr("motion", "hover")}:is(:hover,:focus-visible)`].filter(Boolean).join(",");
    const reactive = [auto && attr("motion", "auto"), hover && attr("motion", "hover")].filter(Boolean).join(",");
    css +=
      `@media (prefers-reduced-motion:no-preference){` +
      transitions(`${ROOT}:is(${reactive})`) +
      loops(`${ROOT}:is(${looping})`) +
      reactions(`${ROOT}:is(${reactive})`) +
      `}`;
  }
  if (always) {
    const s = `${ROOT}${attr("motion", "always")}`;
    css += transitions(s) + loops(s) + reactions(s);
  }
  return css + keyframes();
}
