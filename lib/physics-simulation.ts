"use client";

/*
 * Adapted from Winkfold's physics hero (https://github.com/AdityaKodez/winkfold), MIT; see NOTICE.
 * Changes: pieces are inline Persona SVGs that follow the pointer, a plain click drops a face,
 * and a held face is pinned to the pointer instead of hanging from a spring.
 */
import { renderSketchSvg } from "./sketch";
import { renderAvatarSvg } from "persona-avatars/core";
import { renderBloomsSvg } from "persona-avatars/blooms/core";
import { renderDoodlesSvg } from "persona-avatars/doodles/core";
import { renderGemsSvg } from "persona-avatars/gems/core";
import { renderMoodsSvg } from "persona-avatars/moods/core";
import { renderPlanetsSvg } from "persona-avatars/planets/core";
import { trackPointer } from "persona-avatars";

import type MatterNS from "matter-js";

export type PieceShape = "circle" | "squircle" | "square";
/** The other packs a piece can come from. */
export type PackKind = "gems" | "blooms" | "planets" | "moods" | "doodles";
const PACK_RENDERERS = { gems: renderGemsSvg, blooms: renderBloomsSvg, planets: renderPlanetsSvg, moods: renderMoodsSvg, doodles: renderDoodlesSvg } as const;
/** With `sketch`, the piece is that hand-drawn character; with `pack` and `avatar`, a stone, flower, planet or mood; without, the portrait drawn from `name`. */
export type PhysicsPiece = { id: string; name: string; shape: PieceShape; sketch?: string; pack?: PackKind; avatar?: string };
export type LaunchFace = (piece: PhysicsPiece, source: HTMLButtonElement) => void;

type Prop = {
  piece: PhysicsPiece;
  element: HTMLButtonElement;
  art: HTMLElement;
  untrack?: () => void;
  body: MatterNS.Body;
  offsetX: number;
  offsetY: number;
  radius: number;
  lastX: number;
  lastY: number;
  lastAngle: number;
  offscreen: boolean;
  moving: boolean;
  impactAnimation?: Animation;
  spawned?: boolean;
  mobileFill?: boolean;
  exiting?: boolean;
  /** While a tossed face is still flipping, it is left to spin. */
  freeUntil?: number;
  fadeTimer?: number;
  removeTimer?: number;
};

type DragBrush = {
  id: number; lastX: number; lastY: number; lastTime: number; vx: number; vy: number;
  lastSpawnX: number; lastSpawnY: number; lastSpawnTime: number; hasSpawned: boolean;
};

const STEP = 1000 / 60;
const MOBILE_BP = 680;
const MOBILE_VARIATIONS = [0.92, 1.08, 0.98, 0.88, 1.04, 0.96, 1.1, 0.94, 1.02, 0.9, 1.06, 0.97];
const MOBILE_TILTS = [-13, 11, -9, 14, -7, 10, -12, 8, -14, 9, -10, 13];
const ENTRANCES: readonly [number, number, number, number?][] = [
  [12, 0.08, 0.007, 0.5], [138, 0.05, -0.008], [264, 0.03, 0.006], [48, 0.06, -0.006],
  [176, 0.02, 0.007], [302, -0.03, -0.005], [86, 0.04, 0.006], [214, -0.02, -0.007],
  [340, -0.05, 0.005], [118, -0.04, -0.006], [112, 0.04, 0.006], [334, 0.05, -0.005],
  [208, 0.02, 0.007], [80, -0.04, -0.006], [296, 0.03, 0.005], [170, -0.02, -0.007, 0.75],
  [42, -0.06, 0.006], [258, -0.03, -0.006], [132, -0.05, 0.008], [16, -0.08, -0.007],
];
const ARROW_VELOCITY: Record<string, [number, number]> = {
  ArrowLeft: [-12, -9], ArrowRight: [12, -9], ArrowUp: [0, -18], ArrowDown: [0, 10],
};
const clamp = (v: number, min: number, max: number) => Math.max(min, Math.min(max, v));
let serial = 0;

/** Draw a portrait into an element and let it follow the pointer. */
export function mountPortrait(host: HTMLElement, { name, shape, sketch, pack, avatar }: PhysicsPiece): () => void {
  if (pack && avatar) {
    host.innerHTML = PACK_RENDERERS[pack]({ avatar, size: 100, motion: "always", embedStyles: false });
    const art = host.querySelector("svg") as SVGSVGElement;
    art.setAttribute("aria-hidden", "true");
    art.setAttribute("data-pa-interactive", "");
    return follow(host);
  }
  if (sketch) {
    host.innerHTML = renderSketchSvg(sketch);
    return follow(host);
  }
  host.innerHTML = renderAvatarSvg({ name, size: 100, shape, embedStyles: false, idPrefix: `field${++serial}` });
  const svg = host.querySelector("svg") as SVGSVGElement;
  svg.setAttribute("aria-hidden", "true");
  svg.setAttribute("data-pa-interactive", "");
  return follow(host);
}

/** Let the portrait inside an element follow the pointer. Returns the way to stop. */
function follow(host: HTMLElement): () => void {
  const svg = host.querySelector("svg");
  return svg ? trackPointer(svg) : () => {};
}

export interface PhysicsSimulationOptions {
  stage: HTMLDivElement;
  pieces: PhysicsPiece[];
  pool?: PhysicsPiece[];
  launchRef?: { current: LaunchFace | null };
  colliderRef?: { current: HTMLElement | null };
  impactCallbackRef: { current: ((intensity: number) => void) | undefined };
  nextLaunchDirRef: { current: -1 | 1 };
  entranceDelayMs: number;
  mountTime: number;
}

export function createPhysicsSimulation(
  Matter: typeof MatterNS,
  { stage, pieces, pool, launchRef, colliderRef, impactCallbackRef, nextLaunchDirRef, entranceDelayMs, mountTime }: PhysicsSimulationOptions
): () => void {
  const { Bodies, Body, Composite, Engine, Events, Sleeping, Vector } = Matter;
  const avatarPool = pool?.length ? pool : pieces;
  const baseIds = new Set(pieces.map((p) => p.id));
  const extraPool = avatarPool.filter((i) => !baseIds.has(i.id));
  const mobileFillSource = extraPool.length ? extraPool : avatarPool;
  const baseElements = Array.from(stage.querySelectorAll<HTMLButtonElement>(".field-piece:not(.is-spawned):not(.is-mobile-fill)"));
  const baseArts = baseElements.map((el) => el.querySelector<HTMLElement>(".piece-art") as HTMLElement);
  const baseUntrack = baseArts.map((art, i) => mountPortrait(art, pieces[i]));
  const baseTilts = baseElements.map((el) => ((Number.parseFloat(getComputedStyle(el).getPropertyValue("--tilt")) || 0) * Math.PI) / 180);
  const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const devMem = "deviceMemory" in navigator ? Number((navigator as { deviceMemory?: number }).deviceMemory) : 8;
  const isLowPower = (navigator.hardwareConcurrency > 0 && navigator.hardwareConcurrency <= 4) || (Number.isFinite(devMem) && devMem <= 4);

  const engine = Engine.create({
    enableSleeping: true,
    gravity: { x: 0, y: 1.12 },
    positionIterations: isLowPower ? 3 : 4,
    velocityIterations: isLowPower ? 2 : 3,
    constraintIterations: 2,
  });

  let props: Prop[] = [];
  const bodyToProp = new Map<number, Prop>();
  const elementToProp = new WeakMap<Element, Prop>();
  let heroColliders: MatterNS.Body[] = [];
  let drag: {
    id: number; prop: Prop; captureTarget: Element;
    grip: MatterNS.Vector; at: MatterNS.Vector; velocity: MatterNS.Vector; time: number;
  } | null = null;
  let brush: DragBrush | null = null;
  const recentQueue: string[] = [];
  const recentSet = new Set<string>();

  let width = 0, height = 0, floor = 0, sideGap = 0, isMobile = false, isInView = true;
  let stageRect = stage.getBoundingClientRect();
  let frame = 0, last = 0, remainder = 0, lastImpactAt = 0, activeSquashes = 0;
  let arranged = false;

  let resizeDebounceTimer: number | undefined, entranceTimer: number | undefined;

  const hasAwakeBodies = () => {
    for (let i = 0; i < props.length; i++) {
      if (!props[i].body.isSleeping) return true;
    }
    return false;
  };

  const createBody = (shape: PieceShape, x: number, y: number, size: number, angle: number, rest: number, fric: number, bScale: number, bIn: number, rIn: number) => {
    const opts = { restitution: rest, friction: fric, frictionAir: 0.011, sleepThreshold: 22 };
    const isBlock = shape !== "circle";
    const body = isBlock
      ? Bodies.rectangle(x, y, size * bScale, size * bScale, { ...opts, chamfer: { radius: size * (shape === "squircle" ? 0.24 : 0.05), quality: 3 } })
      : Bodies.circle(x, y, size * 0.45, opts, 12);
    Body.setInertia(body, body.inertia * (isBlock ? bIn : rIn));
    Body.setAngle(body, angle);
    return body;
  };

  const registerProp = (init: Omit<Prop, "lastX" | "lastY" | "lastAngle">): Prop => {
    const prop: Prop = { ...init, lastX: NaN, lastY: NaN, lastAngle: NaN };
    bodyToProp.set(prop.body.id, prop);
    elementToProp.set(prop.element, prop);
    return prop;
  };

  const syncTransform = (prop: Prop, force = false) => {
    const { body, element } = prop;
    const off = body.position.y + prop.radius < -24;
    if (off && prop.offscreen && !force) return;
    prop.offscreen = off;
    const tx = Math.round((body.position.x - prop.offsetX) * 10) / 10;
    const ty = Math.round((body.position.y - prop.offsetY) * 10) / 10;
    const ang = Math.round(body.angle * 1000) / 1000;
    if (!force && tx === prop.lastX && ty === prop.lastY && ang === prop.lastAngle) return;
    prop.lastX = tx; prop.lastY = ty; prop.lastAngle = ang;
    element.style.transform = `translate3d(${tx}px, ${ty}px, 0) rotate(${ang}rad)`;
  };

  const draw = (force = false) => {
    let anyAwake = false;
    for (let i = 0; i < props.length; i++) {
      const prop = props[i];
      const sleeping = prop.body.isSleeping;
      if (!sleeping) anyAwake = true;
      const shouldMove = !sleeping || drag?.prop === prop;
      const transitioned = shouldMove !== prop.moving;
      if (transitioned) {
        prop.moving = shouldMove;
        if (shouldMove) prop.element.dataset.moving = "";
        else prop.element.removeAttribute("data-moving");
      }
      if (sleeping && !shouldMove && !force && !transitioned) continue;
      syncTransform(prop, force);
    }
    return anyAwake;
  };

  // Portraits are people: after tumbling, roll back to roughly upright.
  const righten = () => {
    for (let i = 0; i < props.length; i++) {
      const { body } = props[i];
      if (body.isSleeping || drag?.prop.body === body || performance.now() < (props[i].freeUntil ?? 0)) continue;
      const lean = Math.atan2(Math.sin(body.angle), Math.cos(body.angle));
      Body.setAngularVelocity(body, body.angularVelocity * 0.9 - lean * 0.012);
    }
  };

  // The held face goes exactly where the pointer is; the engine may not push it around.
  const pin = () => {
    if (!drag) return;
    const { body } = drag.prop;
    Body.setPosition(body, drag.at);
    Body.setVelocity(body, { x: 0, y: 0 });
    Body.setAngularVelocity(body, 0);
  };

  // Repainting dozens of living portraits every frame is what makes dragging stutter. While anything
  // moves they hold still (no eye tracking, CSS loops paused), and they come back once the pile settles.
  let busy = false;
  let calmTimer: number | undefined;
  const hush = () => {
    window.clearTimeout(calmTimer);
    calmTimer = undefined;
    if (busy) return;
    busy = true;
    stage.dataset.busy = "";
    for (const prop of props) prop.untrack?.();
    for (const stop of baseUntrack) stop();
  };
  const calm = () => {
    if (!busy || calmTimer !== undefined) return;
    calmTimer = window.setTimeout(() => {
      calmTimer = undefined;
      busy = false;
      delete stage.dataset.busy;
      baseArts.forEach((art, i) => (baseUntrack[i] = follow(art)));
      for (const prop of props) if (!baseElements.includes(prop.element)) prop.untrack = follow(prop.art);
    }, 250);
  };

  const tick = (now: number) => {
    frame = 0;
    remainder += Math.min(Math.max(0, now - last), 40);
    last = now;
    let substeps = 0;
    while (remainder + 0.6 >= STEP && substeps < 2) {
      righten();
      pin();
      Engine.update(engine, STEP);
      remainder = Math.max(0, remainder - STEP);
      substeps++;
    }
    if (substeps === 2 && remainder > STEP) remainder = 0;
    pin();
    const anyAwake = substeps > 0 ? draw(false) : hasAwakeBodies();
    if ((drag || anyAwake) && !document.hidden && isInView) frame = requestAnimationFrame(tick);
    else if (!brush) calm();
  };

  const wake = () => {
    if (frame || document.hidden || !isInView || (!drag && !hasAwakeBodies())) return;
    hush();
    last = performance.now();
    remainder = 0;
    frame = requestAnimationFrame(tick);
  };

  const clearPropTimers = (p: Prop) => {
    window.clearTimeout(p.fadeTimer);
    window.clearTimeout(p.removeTimer);
    p.fadeTimer = p.removeTimer = undefined;
  };

  const removeSpawned = (prop: Prop) => {
    clearPropTimers(prop);
    prop.untrack?.();
    bodyToProp.delete(prop.body.id);
    Composite.remove(engine.world, prop.body);
    const idx = props.indexOf(prop);
    if (idx !== -1) props.splice(idx, 1);
    prop.element.remove();
    const { x: px, y: py } = prop.body.position;
    for (let i = 0; i < props.length; i++) {
      const o = props[i];
      if (Math.abs(o.body.position.x - px) < (o.radius + prop.radius) * 2.5 && o.body.position.y <= py + prop.radius * 1.5) {
        Sleeping.set(o.body, false);
      }
    }
    wake();
  };

  const beginExit = (prop: Prop) => {
    if (!prop.spawned || prop.exiting) return;
    prop.impactAnimation?.cancel();
    window.clearTimeout(prop.fadeTimer);
    prop.fadeTimer = undefined;
    prop.exiting = true;
    prop.element.dataset.exiting = "";
    prop.element.style.pointerEvents = "none";
    prop.removeTimer = window.setTimeout(() => removeSpawned(prop), 260);
  };

  const scheduleExit = (prop: Prop, delay?: number) => {
    if (!prop.spawned || prop.exiting) return;
    clearPropTimers(prop);
    prop.fadeTimer = window.setTimeout(() => beginExit(prop), delay ?? 3300 + Math.random() * 1100);
  };

  const clearDynamicProps = () => {
    for (let i = 0; i < props.length; i++) {
      const p = props[i];
      p.impactAnimation?.cancel();
      if (p.spawned || p.mobileFill) { clearPropTimers(p); p.untrack?.(); p.element.remove(); }
    }
  };

  const stopBrush = () => {
    if (!brush) return;
    const { id } = brush;
    brush = null;
    stage.removeAttribute("data-painting");
    if (stage.hasPointerCapture(id)) stage.releasePointerCapture(id);
  };

  const releasePointer = () => {
    if (!drag) return;
    const { prop, id, captureTarget, velocity, time } = drag;
    drag = null;
    Sleeping.set(prop.body, false);
    // A pointer that stopped before letting go drops the face; a moving one throws it.
    const thrown = performance.now() - time < 80 ? velocity : { x: 0, y: 0 };
    const speed = Vector.magnitude(thrown);
    Body.setVelocity(prop.body, speed > 42 ? Vector.mult(thrown, 42 / speed) : thrown);
    prop.element.removeAttribute("data-grabbed");
    if (captureTarget.hasPointerCapture(id)) captureTarget.releasePointerCapture(id);
    if (prop.spawned && !prop.exiting) scheduleExit(prop);
    wake();
  };

  const pickRandomAvatar = (): PhysicsPiece => {
    const len = avatarPool.length;
    const limit = Math.min(6, Math.max(1, len - 1));
    const start = Math.floor(Math.random() * len);
    let chosen = avatarPool[start] ?? avatarPool[0];
    if (len > limit) {
      for (let offset = 0; offset < len; offset++) {
        const candidate = avatarPool[(start + offset) % len];
        if (!recentSet.has(candidate.id)) { chosen = candidate; break; }
      }
    }
    recentQueue.push(chosen.id);
    recentSet.add(chosen.id);
    if (recentQueue.length > limit) {
      const dropped = recentQueue.shift()!;
      if (!recentQueue.includes(dropped)) recentSet.delete(dropped);
    }
    return chosen;
  };

  const createDynamicEl = (piece: PhysicsPiece, size: number, kind: "spawned" | "mobile-fill") => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = `field-piece is-${kind}`;
    button.style.width = `${size}px`;
    button.setAttribute("aria-label", `Toss ${piece.name}`);
    const art = document.createElement("span");
    art.className = "piece-art";
    button.append(art);
    const untrack = mountPortrait(art, piece);
    if (busy) untrack();
    return { button, art, untrack };
  };

  const spawnPiece = (piece: PhysicsPiece, size: number, pos: MatterNS.Vector, angle: number, vel: MatterNS.Vector, spin: number, fromInline = false) => {
    const maxSpawned = isMobile ? 16 : 28;
    let activeCount = 0;
    let oldest: Prop | undefined;
    for (let i = 0; i < props.length; i++) {
      const p = props[i];
      if (p.spawned && !p.exiting) {
        activeCount++;
        if (!oldest && drag?.prop !== p) oldest = p;
      }
    }
    if (activeCount >= maxSpawned && oldest) beginExit(oldest);

    const { button: element, art, untrack } = createDynamicEl(piece, size, "spawned");
    if (fromInline) element.classList.add("is-inline-launch");
    element.dataset.moving = "";
    stage.append(element);

    const body = createBody(piece.shape, pos.x, pos.y, size, angle, 0.58, 0.42, 0.96, 6.5, 2.6);
    Body.setVelocity(body, vel);
    Body.setAngularVelocity(body, spin * 0.85);

    const radius = size / 2;
    const prop = registerProp({ piece, element, art, untrack, body, offsetX: radius, offsetY: radius, radius, offscreen: false, moving: true, spawned: true });
    props.push(prop);
    Composite.add(engine.world, body);
    if (fromInline) prop.freeUntil = performance.now() + 620;
    scheduleExit(prop, fromInline ? 16000 : undefined);
    syncTransform(prop, true);
    wake();
  };

  const launchFace: LaunchFace = (piece, source) => {
    if (motion.matches) return;
    if (!arranged) { window.clearTimeout(entranceTimer); entranceTimer = undefined; arrange(true); }
    if (!width || !height) return;
    const bounds = source.getBoundingClientRect();
    stageRect = stage.getBoundingClientRect();
    const style = getComputedStyle(source);
    const matrix = new DOMMatrixReadOnly(style.transform === "none" ? undefined : style.transform);
    const size = Number.parseFloat(style.width) * Math.hypot(matrix.a, matrix.b);
    if (!Number.isFinite(size) || size <= 0) return;
    const x = bounds.left + bounds.width / 2 - stageRect.left;
    const y = bounds.top + bounds.height / 2 - stageRect.top;
    const dir = nextLaunchDirRef.current;
    nextLaunchDirRef.current = dir === 1 ? -1 : 1;
    const boost = dir * (width / 2 - x) > 0 ? Math.min(1.6, Math.abs(width / 2 - x) * 0.014) : 0;
    spawnPiece(
      piece, size, { x, y }, Math.atan2(matrix.b, matrix.a),
      { x: dir * (4.6 + boost + (Math.random() - 0.5) * 0.45), y: -10.5 + (Math.random() - 0.5) * 0.6 },
      dir * 0.23, true
    );
  };

  const buildHeroColliders = (bounds: DOMRect): MatterNS.Body[] => {
    const target = colliderRef?.current;
    if (!target || !width || !height || width <= MOBILE_BP) return [];
    const els = [target];
    const bodies: MatterNS.Body[] = [];
    for (const el of els) {
      const r = el.getBoundingClientRect();
      if (r.width < 12 || r.height < 12) continue;
      bodies.push(Bodies.rectangle(
        r.left + r.width / 2 - bounds.left, r.top + r.height / 2 - bounds.top, r.width, r.height,
        { isStatic: true, restitution: 0.62, friction: 0.06, frictionStatic: 0.05, chamfer: { radius: Math.max(4, Math.min(r.height, r.width) / 2 - 1), quality: 6 }, label: "hero-collider" }
      ));
    }
    return bodies;
  };

  const syncHeroColliders = () => {
    if (!arranged) return;
    if (heroColliders.length) Composite.remove(engine.world, heroColliders);
    stageRect = stage.getBoundingClientRect();
    heroColliders = buildHeroColliders(stageRect);
    if (heroColliders.length) Composite.add(engine.world, heroColliders);
  };

  const squashSticker = (body: MatterNS.Body, normal: MatterNS.Vector, speed: number) => {
    if (body.isStatic || drag?.prop.body === body || activeSquashes >= (isMobile || isLowPower ? 4 : 8)) return;
    const prop = bodyToProp.get(body.id);
    if (!prop || prop.exiting || prop.offscreen || prop.impactAnimation?.playState === "running") return;
    const angle = Math.atan2(normal.y, normal.x) - body.angle - Math.PI / 2;
    const sq = Math.min(0.075, speed * 0.004);
    const def = (x: number, y: number) => `rotate(${angle}rad) scale(${x}, ${y}) rotate(${-angle}rad)`;
    activeSquashes++;
    const anim = prop.art.animate(
      [{ transform: def(1, 1) }, { transform: def(1 + sq * 0.55, 1 - sq), offset: 0.14 }, { transform: def(1 - sq * 0.2, 1 + sq * 0.35), offset: 0.5 }, { transform: def(1, 1) }],
      { duration: 180, easing: "cubic-bezier(0.23, 1, 0.32, 1)" }
    );
    anim.onfinish = anim.oncancel = () => { activeSquashes = Math.max(0, activeSquashes - 1); };
    prop.impactAnimation = anim;
  };

  const nudgeOffCollider = (pair: MatterNS.Pair, active: boolean) => {
    const isA = pair.bodyA.label === "hero-collider";
    if (!isA && pair.bodyB.label !== "hero-collider") return 0;
    const collider = isA ? pair.bodyA : pair.bodyB;
    const dyn = isA ? pair.bodyB : pair.bodyA;
    if (dyn.isStatic || (active && drag?.prop.body === dyn)) return 0;
    if (dyn.position.y < collider.position.y && Math.abs(dyn.velocity.x) < (active ? 0.65 : 0.85) && (!active || Math.abs(dyn.velocity.y) < 0.65)) {
      const side = dyn.position.x <= collider.position.x ? -1 : 1;
      Body.setVelocity(dyn, { x: side * (active ? 1.4 : 1.35 + Math.random() * 0.7), y: Math.min(dyn.velocity.y, active ? -0.5 : -1.1) });
      Body.setAngularVelocity(dyn, side * (active ? 0.04 : 0.045));
    }
    return !active && dyn.speed > 1.35 ? Math.min(1, dyn.speed / 14) : 0;
  };

  const handleCollision = (event: MatterNS.IEventCollision<MatterNS.Engine>) => {
    if (motion.matches) return;
    let strongest = 0;
    for (let i = 0; i < event.pairs.length; i++) {
      const pair = event.pairs[i];
      const { bodyA, bodyB, normal } = pair.collision;
      const closing = (bodyB.velocity.x - bodyA.velocity.x) * normal.x + (bodyB.velocity.y - bodyA.velocity.y) * normal.y;
      if (closing >= 7) { squashSticker(bodyA, normal, closing); squashSticker(bodyB, normal, closing); }
      if (heroColliders.length) strongest = Math.max(strongest, nudgeOffCollider(pair, false));
    }
    const now = performance.now();
    if (strongest > 0 && now - lastImpactAt >= 95) { lastImpactAt = now; impactCallbackRef.current?.(strongest); }
  };

  const handleActiveCollision = (event: MatterNS.IEventCollision<MatterNS.Engine>) => {
    if (!heroColliders.length || motion.matches) return;
    for (let i = 0; i < event.pairs.length; i++) nudgeOffCollider(event.pairs[i], true);
  };

  const spawnTrailPiece = (pos: MatterNS.Vector, vx: number, vy: number) => {
    if (!avatarPool.length) return;
    const baseSize = width <= MOBILE_BP ? clamp(width * 0.108, 38, 56) : clamp(width * 0.06, 46, 88);
    const size = Math.round(baseSize * (0.84 + Math.random() * 0.3));
    const r = size / 2;
    const cx = clamp(pos.x + (Math.random() - 0.5) * 14, sideGap + r, width - sideGap - r);
    let cy = clamp(pos.y + (Math.random() - 0.5) * 14, r, floor - r);
    for (const c of heroColliders) {
      if (cx + r * 0.7 > c.bounds.min.x && cx - r * 0.7 < c.bounds.max.x && cy + r * 0.7 > c.bounds.min.y && cy - r * 0.7 < c.bounds.max.y) {
        cy = Math.max(r, c.bounds.min.y - r - 4);
      }
    }
    const launch = { x: vx * 0.34 + (Math.random() - 0.5) * 2.8, y: Math.min(6, vy * 0.28 - 2.6 - Math.random() * 2.2) };
    const spd = Math.hypot(launch.x, launch.y);
    if (spd > 18) { launch.x *= 18 / spd; launch.y *= 18 / spd; }
    spawnPiece(pickRandomAvatar(), size, { x: cx, y: cy }, ((Math.random() - 0.5) * 28 * Math.PI) / 180, launch, (Math.abs(vx) > 0.5 ? Math.sign(vx) * 0.045 : 0) + (Math.random() - 0.5) * 0.09);
  };

  function arrange(drop: boolean) {
    arranged = true;
    activeSquashes = 0;
    stopBrush(); releasePointer(); clearDynamicProps(); bodyToProp.clear();
    Composite.clear(engine.world, false); Engine.clear(engine); heroColliders = [];

    width = stage.clientWidth;
    height = stage.clientHeight;
    floor = height - Number.parseFloat(getComputedStyle(stage).paddingBottom);
    sideGap = Math.min(16, width * 0.015);
    isMobile = width <= MOBILE_BP;
    engine.positionIterations = isMobile || isLowPower ? 3 : 4;
    engine.velocityIterations = isMobile || isLowPower ? 2 : 3;
    stageRect = stage.getBoundingClientRect();

    const metrics = baseElements.map((el) => ({ left: el.offsetLeft, top: el.offsetTop, width: el.offsetWidth }));
    const avgSize = metrics.length ? metrics.reduce((s, m) => s + m.width, 0) / metrics.length : 44;

    let extraCount = 0;
    if (isMobile && avgSize > 0 && mobileFillSource.length) {
      const tr = colliderRef?.current?.getBoundingClientRect();
      const bottomSpace = Math.max(0, floor - (tr && tr.height > 0 ? tr.bottom - stageRect.top : height * 0.56));
      const targetDepth = Math.max(0, bottomSpace - clamp(bottomSpace * 0.24, 48, 72));
      extraCount = clamp(Math.round((Math.max(120, width - sideGap * 2) * targetDepth) / (avgSize * avgSize * 0.98)) - baseElements.length, 0, 36);
    }

    heroColliders = buildHeroColliders(stageRect);
    const usableW = Math.max(120, width - sideGap * 2);
    const fillCols = clamp(Math.floor((usableW - avgSize * 0.6) / (avgSize * 1.24)) + 1, 4, 7);
    const fillRowStep = Math.max(82, avgSize * 1.9);
    const fillStart = 340 + avgSize * 1.85;
    const wallPad = Math.max(740, (extraCount ? fillStart + Math.floor((extraCount - 1) / fillCols) * fillRowStep + 40 : 340) + 320);
    const wallY = height / 2 - (wallPad - 140) / 2;
    const border = { isStatic: true, friction: 0.5, restitution: 0.55 };
    const walls = [
      Bodies.rectangle(sideGap - 70, wallY, 140, height + wallPad, border),
      Bodies.rectangle(width - sideGap + 70, wallY, 140, height + wallPad, border),
      Bodies.rectangle(width / 2, floor + 70, width + 280, 140, border),
    ];

    const baseProps = baseElements.map((element, i) => {
      const piece = pieces[i], art = baseArts[i], m = metrics[i], size = m.width, r = size / 2;
      const [offset, drift, spin] = ENTRANCES[i % ENTRANCES.length];
      const tilt = baseTilts[i] ?? 0;
      const x = isMobile ? clamp(m.left, sideGap + r, width - sideGap - r) : m.left;
      const y = drop ? -size * 0.74 - (offset + (isMobile && i === 10 ? 76 : 0)) : m.top;
      const body = createBody(piece.shape, x, y, size, tilt, 0.55, 0.43, 0.98, 7, 2.65);
      if (drop) {
        Body.setVelocity(body, { x: drift * Math.min(1, width / 720), y: 1.75 });
        Body.setAngularVelocity(body, spin * 0.63);
      } else if (!isMobile) {
        Body.setPosition(body, { x, y: floor - (body.bounds.max.y - body.position.y) });
        Sleeping.set(body, true);
      }
      element.removeAttribute("data-moving");
      return registerProp({ piece, element, art, body, offsetX: m.left + r, offsetY: m.top + r, radius: r, offscreen: drop, moving: false });
    });

    const fillProps: Prop[] = [];
    if (extraCount > 0) {
      const frag = document.createDocumentFragment();
      for (let k = 0; k < extraCount; k++) {
        const piece = mobileFillSource[k % mobileFillSource.length];
        const size = Math.round(avgSize * MOBILE_VARIATIONS[k % MOBILE_VARIATIONS.length]);
        const r = size / 2;
        const { button: element, art, untrack } = createDynamicEl(piece, size, "mobile-fill");
        frag.append(element);
        const tilt = (MOBILE_TILTS[k % MOBILE_TILTS.length] * Math.PI) / 180;
        const row = Math.floor(k / fillCols), col = k % fillCols;
        const colCount = Math.min(fillCols, extraCount - row * fillCols);
        const baseT = colCount <= 1 ? 0.5 : col / (colCount - 1);
        const stagger = row % 2 === 1 && colCount === fillCols ? 0.42 / fillCols : 0;
        const t = clamp(baseT * (1 - stagger) + stagger * 0.5, 0.02, 0.98);
        const x = clamp(sideGap + size * 0.55 + t * Math.max(0, usableW - size * 1.1), sideGap + r, width - sideGap - r);
        const y = drop ? -size * 0.74 - (fillStart + row * fillRowStep + ((col * 17 + row * 13) % 28)) : floor - r;
        const body = createBody(piece.shape, x, y, size, tilt, 0.55, 0.43, 0.98, 7, 2.65);
        if (drop) {
          Body.setVelocity(body, { x: ((width / 2 - x) / width) * 0.14, y: 1.75 });
          Body.setAngularVelocity(body, (k % 2 ? -1 : 1) * 0.0041);
        }
        fillProps.push(registerProp({ piece, element, art, untrack, body, offsetX: r, offsetY: r, radius: r, offscreen: drop, moving: false, mobileFill: true }));
      }
      stage.append(frag);
    }

    props = [...baseProps, ...fillProps];
    if (!drop && isMobile) {
      const stepX = Math.max(32, avgSize * 0.96);
      const perRow = Math.max(4, Math.floor(usableW / stepX));
      const stepY = Math.max(28, avgSize * 0.86);
      props.forEach((p, idx) => {
        const row = Math.floor(idx / perRow), col = idx % perRow;
        const rc = Math.min(perRow, props.length - row * perRow);
        const rawX = width / 2 - ((rc - 1) * stepX) / 2 + col * stepX + (row % 2 ? (rc < perRow ? 0 : stepX * 0.22) : -stepX * 0.12);
        Body.setPosition(p.body, { x: clamp(rawX, sideGap + p.radius, width - sideGap - p.radius), y: floor - row * stepY - (p.body.bounds.max.y - p.body.position.y) });
        Sleeping.set(p.body, true);
      });
    }

    Composite.add(engine.world, [...walls, ...heroColliders, ...props.map((p) => p.body)]);
    draw(true);
    stage.dataset.ready = "";
    wake();

  }

  const pointerPos = (e: PointerEvent) => ({ x: e.clientX - stageRect.left, y: e.clientY - stageRect.top });
  const hit = (t: EventTarget | null) => {
    if (!(t instanceof Element)) return undefined;
    const el = t.closest(".field-piece");
    return el ? elementToProp.get(el) : undefined;
  };

  const grab = (e: PointerEvent) => {
    if (drag || brush || e.button !== 0) return;
    if (!arranged) { window.clearTimeout(entranceTimer); entranceTimer = undefined; arrange(!motion.matches); }
    stageRect = stage.getBoundingClientRect();
    const prop = hit(e.target);
    const anchor = pointerPos(e);
    if (prop) {
      if (prop.exiting) return;
      prop.impactAnimation?.cancel();
      if (prop.spawned) clearPropTimers(prop);
      Sleeping.set(prop.body, false);
      drag = {
        id: e.pointerId, prop, captureTarget: prop.element,
        grip: Vector.sub(prop.body.position, anchor), at: Vector.clone(prop.body.position),
        velocity: { x: 0, y: 0 }, time: performance.now(),
      };
      prop.element.setPointerCapture(e.pointerId);
      prop.element.dataset.grabbed = "";
      wake();
      return;
    }
    if (!avatarPool.length) return;
    brush = { id: e.pointerId, lastX: anchor.x, lastY: anchor.y, lastTime: performance.now(), vx: 0, vy: 0, lastSpawnX: anchor.x, lastSpawnY: anchor.y, lastSpawnTime: 0, hasSpawned: false };
    stage.setPointerCapture(e.pointerId);
    brush.hasSpawned = true;
    brush.lastSpawnTime = performance.now();
    spawnTrailPiece(anchor, 0, 0);
  };

  const move = (e: PointerEvent) => {
    if (brush?.id === e.pointerId) {
      const pos = pointerPos(e), now = performance.now(), dt = Math.max(8, now - brush.lastTime);
      brush.vx = brush.vx * 0.55 + (((pos.x - brush.lastX) / dt) * STEP) * 0.45;
      brush.vy = brush.vy * 0.55 + (((pos.y - brush.lastY) / dt) * STEP) * 0.45;
      brush.lastX = pos.x; brush.lastY = pos.y; brush.lastTime = now;
      const dist = Math.hypot(pos.x - brush.lastSpawnX, pos.y - brush.lastSpawnY);
      if (!brush.hasSpawned ? dist >= 6 : dist >= 58 && now - brush.lastSpawnTime >= 65) {
        brush.hasSpawned = true; brush.lastSpawnX = pos.x; brush.lastSpawnY = pos.y; brush.lastSpawnTime = now;
        stage.dataset.painting = "";
        spawnTrailPiece(pos, brush.vx, brush.vy);
      }
      return;
    }
    if (drag?.id !== e.pointerId) return;
    const anchor = pointerPos(e), { radius } = drag.prop;
    const next = {
      x: clamp(anchor.x + drag.grip.x, sideGap + radius, width - sideGap - radius),
      y: clamp(anchor.y + drag.grip.y, radius, floor - radius),
    };
    const now = performance.now(), dt = Math.max(8, now - drag.time);
    drag.velocity = {
      x: drag.velocity.x * 0.5 + ((next.x - drag.at.x) / dt) * STEP * 0.5,
      y: drag.velocity.y * 0.5 + ((next.y - drag.at.y) / dt) * STEP * 0.5,
    };
    drag.at = next;
    drag.time = now;
    Sleeping.set(drag.prop.body, false);
    pin();
    // Draw now rather than on the next frame.
    syncTransform(drag.prop);
    wake();
  };

  const end = (e: PointerEvent) => {
    if (brush?.id === e.pointerId) stopBrush();
    else if (drag?.id === e.pointerId) releasePointer();
  };

  const toss = (prop: Prop, x: number, y: number) => {
    if (prop.exiting) return;
    if (prop.spawned) scheduleExit(prop);
    Sleeping.set(prop.body, false);
    Body.setVelocity(prop.body, { x, y });
    Body.setAngularVelocity(prop.body, Math.sign(x) * 0.09);
    wake();
  };

  const keyboard = (e: KeyboardEvent) => {
    const prop = hit(e.target), vel = ARROW_VELOCITY[e.key];
    if (prop && vel) { e.preventDefault(); toss(prop, ...vel); }
  };
  const activate = (e: MouseEvent) => {
    const prop = hit(e.target);
    if (prop && e.detail === 0) toss(prop, prop.body.position.x < width / 2 ? 10 : -10, -14);
  };
  const pauseLoop = () => { cancelAnimationFrame(frame); frame = 0; };
  const resumeLoop = () => wake();
  const visibility = () => { if (document.hidden) { stopBrush(); releasePointer(); pauseLoop(); } else resumeLoop(); };
  const refreshStageRect = () => { if (drag || brush) stageRect = stage.getBoundingClientRect(); };

  const intersection = typeof IntersectionObserver !== "undefined"
    ? new IntersectionObserver((entries) => {
        const vis = entries.some((e) => e.isIntersecting);
        if (vis !== isInView) { isInView = vis; if (vis) resumeLoop(); else pauseLoop(); }
      }, { threshold: 0.01 })
    : null;

  const resize = new ResizeObserver((entries) => {
    if (!arranged) return;
    const nw = stage.clientWidth, nh = stage.clientHeight;
    if (Math.abs(nw - width) >= 2 || Math.abs(nh - height) >= 2) {
      window.clearTimeout(resizeDebounceTimer);
      resizeDebounceTimer = window.setTimeout(() => { resizeDebounceTimer = undefined; if (stage.clientWidth !== width || stage.clientHeight !== height) arrange(false); }, 120);
    } else if (entries.some((e) => e.target !== stage)) syncHeroColliders();
  });

  const syncMotion = () => {
    if (!motion.matches) return;
    window.clearTimeout(entranceTimer); entranceTimer = undefined;
    arrange(false);
  };

  Events.on(engine, "collisionStart", handleCollision);
  Events.on(engine, "collisionActive", handleActiveCollision);

  const remainingDelay = Math.max(0, entranceDelayMs - (performance.now() - mountTime));
  if (motion.matches || remainingDelay <= 0) arrange(!motion.matches);
  else entranceTimer = window.setTimeout(() => { entranceTimer = undefined; arrange(true); }, remainingDelay);
  const colliderSettleTimer = window.setTimeout(syncHeroColliders, Math.max(remainingDelay + 520, 1050));

  if (launchRef) launchRef.current = launchFace;
  intersection?.observe(stage);
  resize.observe(stage);
  if (colliderRef?.current) resize.observe(colliderRef.current);
  motion.addEventListener("change", syncMotion);
  stage.addEventListener("pointerdown", grab);
  stage.addEventListener("pointermove", move);
  stage.addEventListener("pointerup", end);
  stage.addEventListener("pointercancel", end);
  stage.addEventListener("lostpointercapture", end);
  stage.addEventListener("keydown", keyboard);
  stage.addEventListener("click", activate);
  document.addEventListener("visibilitychange", visibility);
  window.addEventListener("scroll", refreshStageRect, { capture: true, passive: true });

  return () => {
    if (launchRef?.current === launchFace) launchRef.current = null;
    window.clearTimeout(calmTimer); window.clearTimeout(entranceTimer); window.clearTimeout(colliderSettleTimer); window.clearTimeout(resizeDebounceTimer);
    Events.off(engine, "collisionStart", handleCollision);
    Events.off(engine, "collisionActive", handleActiveCollision);
    intersection?.disconnect(); resize.disconnect();
    motion.removeEventListener("change", syncMotion);
    stage.removeEventListener("pointerdown", grab); stage.removeEventListener("pointermove", move);
    stage.removeEventListener("pointerup", end); stage.removeEventListener("pointercancel", end);
    stage.removeEventListener("lostpointercapture", end); stage.removeEventListener("keydown", keyboard);
    stage.removeEventListener("click", activate); document.removeEventListener("visibilitychange", visibility);
    window.removeEventListener("scroll", refreshStageRect, { capture: true });
    stopBrush(); releasePointer(); clearDynamicProps(); bodyToProp.clear();
    baseUntrack.forEach((stop) => stop());
    cancelAnimationFrame(frame); Composite.clear(engine.world, false); Engine.clear(engine);
    delete stage.dataset.ready;
    delete stage.dataset.busy;
  };
}
