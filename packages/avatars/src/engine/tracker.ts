/**
 * Pointer following for interactive avatars: one window listener and one animation frame loop shared
 * by every avatar on the page. Only CSS custom properties are written (CSSOM, so strict CSP is fine).
 */
import { BRAND } from "../brand.js";
import { irisOffset, MARK_TRACK, TRACK as LIMITS } from "./timeline.js";
import type { AvatarMotion } from "./types.js";

const P = BRAND.prefix;
const EASE = 0.14;

interface Entry {
  el: SVGSVGElement;
  motion: AvatarMotion;
  visible: boolean;
  x: number;
  y: number;
}

const entries = new Map<Element, Entry>();
let pointer: { x: number; y: number } | null = null;
let frame = 0;
let observer: IntersectionObserver | null = null;

const clamp = (value: number) => Math.max(-1, Math.min(1, value));

function step() {
  frame = 0;
  let moving = false;
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const targets: [Entry, number, number][] = [];
  // Read every rect before writing any style, to avoid layout thrash.
  for (const entry of entries.values()) {
    if (!entry.visible) continue;
    let tx = 0;
    let ty = 0;
    const follows = entry.motion === "always"
      || (!reduced && (entry.motion === "auto" || entry.el.matches(":hover,:focus-visible")));
    if (pointer && follows) {
      const box = entry.el.getBoundingClientRect();
      const reach = Math.max(box.width * 1.5, 260);
      tx = clamp((pointer.x - (box.left + box.width / 2)) / reach);
      ty = clamp((pointer.y - (box.top + box.height * 0.42)) / reach);
    }
    targets.push([entry, tx, ty]);
  }
  for (const [entry, tx, ty] of targets) {
    entry.x += (tx - entry.x) * EASE;
    entry.y += (ty - entry.y) * EASE;
    if (Math.abs(tx - entry.x) > 0.004 || Math.abs(ty - entry.y) > 0.004) moving = true;
    else {
      entry.x = tx;
      entry.y = ty;
    }
    const { style } = entry.el;
    const [ix, iy] = irisOffset(entry.x, entry.y, entry.el.getAttribute(`data-${P}`) === "mark" ? MARK_TRACK : LIMITS);
    style.setProperty(`--${P}-ix`, `${ix.toFixed(2)}px`);
    style.setProperty(`--${P}-iy`, `${iy.toFixed(2)}px`);
    style.setProperty(`--${P}-nx`, entry.x.toFixed(3));
    style.setProperty(`--${P}-ny`, entry.y.toFixed(3));
    style.setProperty(`--${P}-rot`, `${(entry.x * LIMITS.rot).toFixed(2)}deg`);
    style.setProperty(`--${P}-hx`, `${(entry.x * LIMITS.hx).toFixed(2)}px`);
    style.setProperty(`--${P}-hy`, `${(entry.y * LIMITS.hy).toFixed(2)}px`);
    entry.el.toggleAttribute(`data-${P}-tracking`, entry.x !== 0 || entry.y !== 0);
  }
  if (moving) schedule();
}

function schedule() {
  if (!frame) frame = requestAnimationFrame(step);
}

const onMove = (event: PointerEvent) => {
  pointer = { x: event.clientX, y: event.clientY };
  schedule();
};

const onLeave = () => {
  pointer = null;
  schedule();
};

function listen(on: boolean) {
  const method = on ? "addEventListener" : "removeEventListener";
  window[method]("pointermove", onMove as EventListener, { passive: true });
  window[method]("scroll", schedule, { passive: true, capture: true });
  document.documentElement[method]("pointerleave", onLeave);
}

/** Start following the pointer. Returns a cleanup function. */
export function trackPointer(el: SVGSVGElement, motion: AvatarMotion = "auto"): () => void {
  if (motion === "off") return () => {};
  if (!entries.size) listen(true);
  if (typeof IntersectionObserver !== "undefined") {
    observer ??= new IntersectionObserver((records) => {
      for (const record of records) {
        const entry = entries.get(record.target);
        if (entry) entry.visible = record.isIntersecting;
      }
      schedule();
    });
  }
  entries.set(el, { el, motion, visible: true, x: 0, y: 0 });
  observer?.observe(el);

  return () => {
    observer?.unobserve(el);
    entries.delete(el);
    for (const name of ["ix", "iy", "nx", "ny", "rot", "hx", "hy"]) el.style.removeProperty(`--${P}-${name}`);
    el.removeAttribute(`data-${P}-tracking`);
    if (!entries.size) {
      listen(false);
      cancelAnimationFrame(frame);
      frame = 0;
      pointer = null;
    }
  };
}
