"use client";

// The brand mark with legs and gloves, living on the hero buttons: it peeks out from behind Docs,
// climbs up, walks, trips into the join, picks itself up, hops out and sits down. Clicking it gets a
// run of cute faces, and while the Blips banner is showing it goes over for a walk on them.
//
// The routine and its timing are adapted from Winkfold's bridge-walker (MIT, Copyright (c) 2026
// Aditya, see NOTICE). The character, gloves, shoes and drawing code are Persona's.
import { memo, useEffect, useRef } from "react";
import BrandMark from "./brand-mark";
import { createOuting } from "./mascot-outing";
import { ropePaths } from "./mascot-rope";
import { BANNER_EVENT, COPIED_EVENT, REACH_EVENT } from "@/lib/site";
import "./mascot.css";

/** Screen pixels per drawing unit. Drawing units start at the hips. */
const SCALE = 0.56;
/** The mark's 64 unit box, scaled and placed with the bottom of its stem just under the hips. */
const K = 0.8125;
const MARK_AT = `translate(${-17 * K} ${2 - 62 * K}) scale(${K})`;
/** Both arms start under the curve of the P. */
const SHOULDERS = [[-7, -17], [16, -15]] as const;
const CHEER_MS = 1100;
/** Each click shows the next one. */
const MOODS = ["love", "giggle", "cheeky", "wow", "shy"] as const;
type Mood = (typeof MOODS)[number];
const MOOD_MS = 1800;
const HEART = "M0 4.500C-7.500 0-6-5.500-3-5C-1-4.700 0-3 0-2.300C0-3 1-4.700 3-5C6-5.500 7.500 0 0 4.500Z";
/** Where the gloves go for each mood once it is sitting, in drawing units from the hips. */
const MOOD_HANDS: Record<Mood, [Point, Point]> = {
  love: [[4, -9], [18, -9]],
  giggle: [[-15, -5], [40, -38]],
  cheeky: [[-15, -5], [34, -28]],
  wow: [[-22, -30], [42, -34]],
  shy: [[-4, -19], [30, -20]],
};
/** The climb over the rim ends here; until then the body is clipped at the button's edge. */
const CLIMBED = 1060;

type Point = [number, number];
type Face = "smile" | "blink" | "gasp" | "wince" | "wink";
interface Pose {
  at: number;
  action: "climb" | "cross" | "fall" | "sit";
  /** Screen pixels from the buttons' top left corner. */
  hip: Point;
  tilt: number;
  hands: [Point, Point];
  feet: [Point, Point];
  face: Face;
}

const clamp = (v: number, min = 0, max = 1) => Math.max(min, Math.min(max, v));

/** The keyframes, measured from the Docs pill and the command pill. */
function choreography(docs: HTMLElement, command: HTMLElement): Pose[] {
  const start = docs.offsetLeft + 26;
  const edge = docs.offsetLeft + docs.offsetWidth - 16;
  const gap = (docs.offsetLeft + docs.offsetWidth + command.offsetLeft) / 2;
  const floor = command.offsetTop - docs.offsetTop;
  const drop = 11;
  const finish = command.offsetLeft + command.offsetWidth - 34;
  const keys: Pose[] = [];
  let action: Pose["action"] = "climb";
  const key = (at: number, x: number, y: number, tilt: number, left: Point, right: Point, back: Point, front: Point, face: Face = "smile") =>
    keys.push({ at, action, hip: [x, y], tilt, hands: [left, right], feet: [back, front], face });
  const stand = (at: number, x: number, y: number) => key(at, x, y - 17 * SCALE, 0, [-13, -1], [13, -1], [-6, 17], [6, 17]);

  function walk(at: number, from: number, to: number, y: number) {
    const steps = Math.max(2, Math.round((to - from) / 16));
    const stepMs = 190;
    const stride = (to - from) / steps;
    for (let i = 1; i < steps * 6; i++) {
      const phase = i / 6;
      const swing = Math.sin(phase * Math.PI);
      const lift = Math.abs(Math.cos(phase * Math.PI));
      const height = 15 + 2.5 * lift;
      // One shoe stays planted for the whole step as the other passes it.
      const shoe = (offset: number): Point => {
        const p = (phase + 0.5 + offset) % 2;
        const u = p <= 1 ? 0.5 - p : -Math.cos((p - 1) * Math.PI) / 2;
        return [(u * stride) / SCALE + (offset ? 1 : -2), height - (p > 1 ? 7 * lift : 0)];
      };
      key(at + phase * stepMs, from + phase * stride, y - height * SCALE, 5 + 3 * swing,
        [-8 - 11 * swing, -1 - 5 * swing ** 2], [11 + 7 * swing, -2 - 6 * swing ** 2], shoe(0), shoe(1));
    }
    const end = at + steps * stepMs;
    stand(end, to, y);
    return end;
  }

  // Peek from behind Docs, blink, duck for leverage, then hook one knee over the edge.
  key(0, start, 33, -9, [-13, -27], [13, -27], [-5, 16], [5, 16]);
  key(180, start, 17, -9, [-13, -26], [13, -26], [-5, 16], [5, 16]);
  key(330, start, 11, -5, [-13, -17], [13, -17], [-5, 16], [5, 16]);
  key(510, start, 11, -5, [-13, -17], [13, -17], [-5, 16], [5, 16], "blink");
  key(600, start, 14, 2, [-13, -22], [13, -22], [-5, 16], [5, 16]);
  key(740, start, 18, 5, [-13, -28], [13, -28], [-5, 16], [5, 16], "wince");
  key(930, start, 1, 15, [-13, -1], [13, -1], [-5, 15], [18, -2], "wince");
  key(CLIMBED, start, -6, 10, [-13, 9], [14, 5], [-8, 8], [13, 9]);
  action = "cross";
  key(1180, start, -4, 9, [-14, 5], [15, 1], [-8, 6], [10, 6]);
  stand(1360, start, 0);

  // Miss a step at the end of Docs and tip over the edge.
  const trip = walk(1490, start, edge, 0);
  key(trip + 115, edge + 6, -10, 15, [-18, -12], [17, -9], [-8, 16], [14, 14], "gasp");
  key(trip + 250, edge + 10, -11, 10, [-18, -17], [19, -16], [-12, 16], [16, 7], "gasp");
  // Clear the rim, then fall under gravity into the join.
  const takeoff = trip + 330;
  const ledge = edge + 13;
  const fallMs = 205;
  const impact = takeoff + fallMs;
  for (let i = 0; i < 5; i++) {
    const t = i / 5;
    key(takeoff + fallMs * t, ledge + (gap - ledge) * t, -11 + (drop + 10) * t * t, -8 - 10 * t,
      [-20, -21 + 15 * t ** 3], [20, -22 + 14 * t ** 3], [-11, 13 - 9 * t], [16 - 8 * t, 6 - 3 * t], "gasp");
  }
  // Land on the seat, bounce once, sit there a moment, push off.
  action = "fall";
  key(impact, gap, drop - 1, -10, [-18, -4], [18, -6], [-7, 4], [8, 3], "wince");
  key(impact + 85, gap, drop - 4, -8, [-17, -6], [17, -9], [-7, 5], [7, 2], "wince");
  key(impact + 190, gap, drop - 2, -6, [-16, -1], [16, -1], [-7, 5], [7, 5], "wince");
  key(impact + 430, gap, drop - 2, -6, [-16, -1], [16, -1], [-7, 5], [7, 5], "blink");
  key(impact + 555, gap, drop - 3, 10, [-15, 2], [15, 1], [-6, 6], [7, 6]);
  action = "cross";
  stand(impact + 770, gap, drop);

  // Hop out onto the command pill.
  const resume = impact + 920;
  const landing = gap + 29;
  key(resume, gap, drop - 6, 14, [-17, -6], [16, -6], [-6, 8], [6, 8]);
  key(resume + 145, gap + 12, -14, 7, [-19, -13], [19, -19], [-11, 10], [12, 13]);
  key(resume + 225, gap + 21, -15, 4, [-17, -8], [17, -13], [-10, 12], [11, 15]);
  key(resume + 340, landing, -7, 10, [-15, -4], [15, -4], [-7, 11], [7, 11]);
  stand(resume + 445, landing, floor);

  // Walk to the end, flop down, settle, wink.
  const sit = walk(resume + 445, landing, finish, floor);
  action = "sit";
  key(sit + 160, finish, floor - 11, -6, [-13, -1], [13, -1], [-6, 17], [6, 17]);
  key(sit + 330, finish, floor - 5, 9, [-13, 6], [13, 6], [-8, 14], [9, 14], "blink");
  key(sit + 435, finish, floor - 1, -7, [-13, 0], [13, 0], [-10, 9], [10, 9]);
  key(sit + 620, finish, floor - 2, -4, [-13, 1], [13, 1], [-6, 17], [7, 15]);
  key(sit + 830, finish, floor - 2, -7, [-14, 1], [14, 1], [-9, 9], [5, 19], "wink");
  return keys;
}

/** The mark itself never re-renders while it moves; the loop below poses its parts directly. */
const Body = memo(function Body() {
  return <BrandMark size={64} time={0} blink={0} />;
});

export default function Mascot() {
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = root.current!;
    const stage = el.parentElement!;
    const nav = stage.querySelector<HTMLElement>(".goo");
    const docs = stage.querySelector<HTMLElement>(".goo-docs");
    const command = stage.querySelector<HTMLElement>(".goo-command");
    if (!nav || !docs || !command) return;

    const all = <T extends Element>(selector: string) => [...el.querySelectorAll<T>(selector)];
    const [upper] = all<SVGGElement>("[data-upper]");
    const [torso] = all<SVGGElement>("[data-torso]");
    const [clipped] = all<SVGGElement>("[data-clipped]");
    const [rim] = all<SVGRectElement>("clipPath rect");
    const legs = all<SVGPathElement>("[data-leg]");
    const arms = all<SVGPathElement>("[data-arm]");
    const shoes = all<SVGGElement>("[data-shoe]");
    const soles = all<SVGGElement>("[data-sole]");
    const gloves = all<SVGGElement>("[data-glove]");
    const [rope] = all<SVGGElement>("[data-rope]");
    const strands = all<SVGPathElement>("[data-rope] > path");

    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const found = new Map<string, Element | null>();
    // The mark redraws only when the theme changes, so a part is looked up again only once it detaches.
    const find = (selector: string) => {
      let node = found.get(selector);
      if (!node?.isConnected) found.set(selector, (node = el.querySelector(selector)));
      return node;
    };
    let drawnAt = -Infinity;
    let moodAt = -Infinity;
    let moodIndex = -1;
    let redraw = 0;
    let keys = choreography(docs, command);
    let frame = 0;
    let elapsed = -900;
    let previous = 0;
    let cheeredAt = -Infinity;
    let pointer: Point | null = null;
    const outing = createOuting(SCALE, nav, () => keys[keys.length - 1].hip, (id) => dispatchEvent(new CustomEvent(REACH_EVENT, { detail: id })));

    const set = (node: Element | null | undefined, name: string, value: string | number) => node?.setAttribute(name, String(value));

    function draw(time: number, now: number) {
      const trip = outing.pose(now);
      el.toggleAttribute("data-out", trip !== null);
      const found = keys.findIndex((pose) => pose.at > time);
      const next = found < 0 ? keys.length - 1 : Math.max(1, found);
      // Away from the buttons, the trip's pose stands in for the keyframes.
      const b: Pose = trip ? { ...trip, at: time, action: "cross" } : keys[next];
      const a = trip || found < 0 ? b : keys[next - 1];
      const t = a === b ? 0 : clamp((time - a.at) / (b.at - a.at));
      const mix = (from: number, to: number) => from + (to - from) * t;
      const point = (p: Point, q: Point): Point => [mix(p[0], q[0]), mix(p[1], q[1])];

      const [x, y] = point(a.hip, b.hip);
      const seated = !trip && found < 0;
      const since = now - cheeredAt;
      const happy = !trip && since < CHEER_MS;
      const jump = happy && !still && seated ? Math.sin(Math.PI * Math.min(1, since / 450)) : 0;
      const reach = happy && !still && seated ? Math.max(0, Math.min(1, since / 140, (CHEER_MS - since) / 240)) : 0;
      const moodFor = now - moodAt;
      const mood: Mood | null = !trip && !happy && moodFor < MOOD_MS ? MOODS[moodIndex] : null;
      // Eases into the mood's gesture and back out of it.
      const held = mood ? clamp(Math.min(moodFor / 180, (MOOD_MS - moodFor) / 250)) : 0;
      const giggle = mood === "giggle" && !still ? Math.sin(moodFor / 55) : 0;
      const tilt = mix(a.tilt, b.tilt) + 7 * reach + held * (giggle * 5 + (mood === "shy" ? -6 : mood === "cheeky" ? 8 : 0));
      const hop = still || !mood ? 0 : Math.sin(Math.PI * Math.min(1, moodFor / 340)) * 7;
      el.style.transform = `translate3d(${(nav!.offsetLeft + x).toFixed(1)}px, ${(nav!.offsetTop + y - 8 * jump - hop).toFixed(1)}px, 0)`;
      el.dataset.ready = "";
      // Drawn in the mascot's own units, so measured from the hips.
      const cord = trip?.rope;
      const local = ([px, py]: Point): Point => [(px - x) / SCALE, (py - y) / SCALE];
      const paths = cord ? ropePaths(local(cord.top), local(cord.bottom), cord.slack / SCALE) : null;
      set(rope, "opacity", cord ? cord.opacity.toFixed(2) : 0);
      // In drawing order: shadow, edge, body, then the two lays of the twist.
      strands.forEach((strand, i) => set(strand, "d", paths ? [paths.line, paths.line, paths.line, paths.dark, paths.light][i] : ""));

      // Once seated the legs dangle over the front and swing.
      const swing = seated && !still ? Math.cos(((time - a.at) * 2 * Math.PI) / 1600) : 0;
      const feet = a.feet.map((p, i): Point => {
        if (!seated) return point(p, b.feet[i]);
        const side = i ? 1 : -1;
        return [side * (7 + 4 * jump) - 2 * swing, 15 + side * 5 * swing - 5 * jump];
      });
      const hands = a.hands.map((p, i): Point => {
        const [hx, hy] = point(p, b.hands[i]);
        // The right arm starts under the bowl, so its hand sits further out than the left.
        const resting: Point = [hx + (i ? 13 : -8) + (i ? 12 : -10) * reach, hy - 36 * reach];
        if (!mood || !seated) return resting;
        const [mx, my] = MOOD_HANDS[mood][i];
        const flutter = mood === "giggle" && i ? Math.sin(moodFor / 70) * 5 : 0;
        return [resting[0] + (mx + flutter - resting[0]) * held, resting[1] + (my - resting[1]) * held];
      });

      // While climbing, everything but the gloves is hidden below the button's edge.
      set(rim, "height", 160 - y / SCALE);
      if (time < CLIMBED) clipped.setAttribute("clip-path", "url(#mascot-rim)");
      else clipped.removeAttribute("clip-path");

      set(torso, "transform", `rotate(${tilt.toFixed(1)})`);
      set(upper, "transform", `rotate(${tilt.toFixed(1)})`);

      const fallen = a.action === "fall" && feet.every(([, fy]) => fy < 8);
      feet.forEach(([fx, fy], i) => {
        const hip = i ? 5 : -5;
        const knee = (hip + fx) / 2 + (seated ? 0 : Math.max(0, 16 - fy) * 0.65);
        set(legs[i], "d", fallen ? "" : `M${hip} -3Q${knee} ${fy / 2} ${fx} ${fy - 5}`);
        const backwards = trip ? trip.flip : a.action !== "cross" && !i ? -1 : 1;
        const roll = seated ? (fy - 15) * 5 : Math.min(0, (fy - 13) * 3);
        set(shoes[i], "transform", `translate(${fx} ${fy - 4}) rotate(${roll}) scale(${backwards} 1)`);
        set(shoes[i], "display", fallen ? "none" : "inline");
        // On impact the soles face the viewer.
        set(soles[i], "transform", `translate(${fx + (i ? 4 : -4)} ${fy - 4}) rotate(${fx * 3})`);
        set(soles[i], "display", fallen ? "inline" : "none");
      });

      const climbing = a.action === "climb" && time < 900;
      hands.forEach(([hx, hy], i) => {
        const [sx, sy] = SHOULDERS[i];
        const out = i ? 1 : -1;
        // The elbow bows outwards.
        const ex = (sx + hx) / 2 + out * 6;
        const ey = (sy + hy) / 2 - 1;
        set(arms[i], "d", `M${sx} ${sy}Q${ex} ${ey} ${hx} ${hy}`);
        // Gloves follow the forearm; over the rim the fingers curl down the front of it.
        const angle = climbing ? 90 : (Math.atan2(hy - sy, hx - sx) * 180) / Math.PI;
        set(gloves[i], "transform", `translate(${hx} ${hy}) rotate(${angle.toFixed(1)}) scale(0.8 ${climbing ? out * 0.8 : Math.cos((angle * Math.PI) / 180) < 0 ? -0.8 : 0.8})`);
        set(gloves[i], "display", time < 100 ? "none" : "inline");
      });

      // The face.
      const face: Face | "happy" | Mood = happy ? "happy" : (mood ?? a.face);
      const blinking = !still && seated && !mood && (time % 3600) > 3450;
      const closed = face === "blink" || blinking ? 1 : 0;
      const wink = face === "wink" && (trip !== null || (seated && time - a.at < 700));
      const smile = face === "happy" || face === "love" || face === "giggle" || face === "cheeky" || wink ? 1 : 0;
      const hidden = face === "wince" || face === "happy" || face === "love" || face === "giggle" || face === "shy";
      const squash = (cx: number, cy: number, amount: number) => `translate(${cx} ${cy}) scale(1 ${1 - 0.9 * amount}) translate(${-cx} ${-cy})`;
      const part = (name: string) => find(`[data-part="${name}"]`);
      set(part("eyes"), "transform", face === "wow" ? "translate(34.500 21.850) scale(1.250) translate(-34.500 -21.850)" : squash(34.5, 21.85, closed));
      set(part("eyes"), "opacity", hidden ? 0 : 1);
      set(part("eye-right"), "transform", squash(44.11, 21.71, wink || face === "cheeky" ? 1 : 0));
      set(part("mouth-rest"), "opacity", smile ? 0 : 1);
      set(part("mouth-hover"), "opacity", smile);
      // An open mouth for the gasp.
      for (const mouth of ["neutral", "talk3"]) {
        set(find(`[data-part="mouth-rest"] [data-mouth="${mouth}"]`), "opacity", mouth === ((face === "gasp" || face === "wow") ? "talk3" : "neutral") ? 1 : 0);
      }
      set(find("[data-wince]"), "display", face === "wince" ? "inline" : "none");
      set(find("[data-happy]"), "display", face === "happy" || face === "giggle" ? "inline" : "none");
      for (const name of MOODS) set(find(`[data-mood="${name}"]`), "display", mood === name ? "inline" : "none");
      set(find("[data-blush]"), "display", mood ? "inline" : "none");
      set(find("[data-blush]"), "opacity", held.toFixed(2));
      if (mood !== "love") for (let i = 0; i < 3; i++) set(find(`[data-float="${i}"]`), "opacity", 0);
      else {
        // Little hearts float up and fade.
        [0, 1, 2].forEach((i) => {
          const p = still ? 0.4 : clamp((moodFor - i * 260) / 1100);
          const at = `translate(${[-18, 36, 8][i] + Math.sin(p * 6 + i) * 3} ${-48 - p * 24}) scale(${0.6 + 0.3 * p})`;
          const heart = find(`[data-float="${i}"]`);
          set(heart, "transform", at);
          set(heart, "opacity", p === 0 ? 0 : (1 - p * p).toFixed(2));
        });
      }

      // Eyes follow the pointer once it is settled.
      let look: Point = a.action === "cross" ? [trip?.flip ?? 1, 0] : [0, 0];
      if (pointer && seated) look = pointer;
      for (const eye of ["eye-left", "eye-right"]) set(find(`[data-part="${eye}"] [data-part="iris"]`), "transform", `translate(${look[0] * 1.8} ${look[1] * 1.1})`);
    }

    const tick = (now: number) => {
      // Clamped, so a background tab does not skip the trip.
      elapsed += previous ? Math.min(50, now - previous) : 0;
      previous = now;
      const end = keys[keys.length - 1].at;
      // Sitting quietly needs only half the frames.
      if ((elapsed >= 0 || still) && (elapsed < end || outing.out || now - drawnAt >= 32)) {
        drawnAt = now;
        draw(still ? end : elapsed, now);
      }
      if (!still) frame = requestAnimationFrame(tick);
    };

    const cheer = () => {
      cheeredAt = performance.now();
      // Asked to celebrate early: get to the seat first.
      elapsed = Math.max(elapsed, keys[keys.length - 1].at);
    };
    // A click gets the next cute face.
    const poke = () => {
      moodIndex = (moodIndex + 1) % MOODS.length;
      moodAt = performance.now();
      drawnAt = -Infinity;
      if (!still) return;
      // Without motion there is no loop, so draw the face now and take it away again later.
      draw(keys[keys.length - 1].at, moodAt);
      window.clearTimeout(redraw);
      redraw = window.setTimeout(() => draw(keys[keys.length - 1].at, performance.now()), MOOD_MS);
    };
    const move = (event: PointerEvent) => {
      // Where to look, -1 to 1. Measured here, once per move, rather than every frame.
      const box = el.getBoundingClientRect();
      pointer = [clamp((event.clientX - box.left) / 260, -1, 1), clamp((event.clientY - box.top + 30) / 260, -1, 1)];
    };
    const banner = (event: Event) => {
      const card = (event as CustomEvent<Element | null>).detail;
      if (still) return;
      if (!card) return outing.stop(performance.now());
      // Called early: get to the seat first.
      elapsed = Math.max(elapsed, keys[keys.length - 1].at);
      outing.start(card, performance.now());
    };
    const resize = new ResizeObserver(() => {
      keys = choreography(docs, command);
      if (still) draw(keys[keys.length - 1].at, performance.now());
    });

    resize.observe(nav);
    frame = requestAnimationFrame(tick);
    addEventListener(COPIED_EVENT, cheer);
    addEventListener(BANNER_EVENT, banner);
    addEventListener("pointermove", move, { passive: true });
    el.addEventListener("pointerdown", poke);
    return () => {
      cancelAnimationFrame(frame);
      resize.disconnect();
      removeEventListener(COPIED_EVENT, cheer);
      removeEventListener(BANNER_EVENT, banner);
      removeEventListener("pointermove", move);
      el.removeEventListener("pointerdown", poke);
      window.clearTimeout(redraw);
    };
  }, []);

  return (
    <div className="mascot" ref={root} aria-hidden="true">
      <svg width={1} height={1} viewBox={`0 0 ${1 / SCALE} ${1 / SCALE}`} overflow="visible">
        <defs>
          <clipPath id="mascot-rim">
            <rect x="-80" y="-160" width="170" height="160" />
          </clipPath>
        </defs>
        <g data-rope className="mascot-rope">
          {["shadow", "edge", "core", "dark", "light"].map((part) => <path key={part} className={`mascot-rope-${part}`} />)}
        </g>
        <g data-clipped>
          {[0, 1].map((i) => <path key={i} data-leg className="mascot-limb" />)}
          {[0, 1].map((i) => <path key={i} data-arm className="mascot-limb" />)}
          {[0, 1].map((i) => (
            <g key={i} data-shoe>
              <path className="mascot-white" d="M-6 1C-7-5-4-8 0-7L3-4C8-4 11-2 11 1Z" />
              <path className="mascot-sole" d="M-6.5 1H11.5C12 3.500 10 4.500 8 4.500H-4C-6 4.500-7 3-6.500 1Z" />
              <path className="mascot-seam" d="M0-4L3-1M3-4.500L6-2" />
            </g>
          ))}
          <g data-torso>
            <g transform={MARK_AT}>
              <Body />
            </g>
          </g>
        </g>
        <g data-upper>
          <g transform={MARK_AT}>
            <path data-wince className="mascot-ink" d="M21 18L28 22L21 25.500M48 18L41 22L48 25.500" display="none" />
            <path data-happy className="mascot-ink" d="M21 23Q25 17 29 23M40 23Q44 17 48 23" display="none" />
            <g data-blush display="none" fill="#FF8FB3">
              <ellipse cx="18" cy="29" rx="4.500" ry="2.600" />
              <ellipse cx="51.500" cy="28.500" rx="4.500" ry="2.600" />
            </g>
            <g data-mood="love" display="none" fill="#FF4F81" stroke="#FFFFFF" strokeWidth="1">
              <path d={HEART} transform="translate(25 22)" />
              <path d={HEART} transform="translate(44 21.700)" />
            </g>
            <g data-mood="giggle" display="none" />
            <path data-mood="cheeky" display="none" d="M32 32.500Q32 40 36 40Q40 39.500 39.500 31.500Z" fill="#FF6F91" stroke="#0B0910" strokeWidth="1.500" strokeLinejoin="round" />
            <g data-mood="wow" display="none" fill="#FFFFFF">
              <circle cx="26.400" cy="20" r="1.700" />
              <circle cx="45.500" cy="19.700" r="1.700" />
              <circle cx="23.500" cy="24" r="0.800" />
              <circle cx="42.600" cy="23.700" r="0.800" />
              <path d="M62 6L63.500 10L67.500 11.500L63.500 13L62 17L60.500 13L56.500 11.500L60.500 10ZM2 2L3 5L6 6L3 7L2 10L1 7L-2 6L1 5Z" fill="#FFCF42" />
            </g>
            <path data-mood="shy" display="none" className="mascot-ink" d="M21 21Q25 26 29 21M40 20.700Q44 25.700 48 20.700" />
          </g>
        </g>
        {[0, 1, 2].map((i) => (
          <g key={i} data-float={i} opacity="0">
            <path d={HEART} fill="#FF4F81" />
          </g>
        ))}
        {[0, 1].map((i) => (
          <g key={i} data-sole display="none">
            <ellipse className="mascot-white" rx="6" ry="7" />
            <ellipse className="mascot-sole" rx="3.500" ry="4.500" />
          </g>
        ))}
        {[0, 1].map((i) => (
          <g key={i} data-glove display="none">
            {/* Wrist at the origin, fingers along +x, thumb towards -y. */}
            <path className="mascot-white" d="M4-4C4-9 9-11 11-8.500C12-6.500 10.500-5 9-4.500Z" />
            <path className="mascot-white" d="M2-4.500C5-6.500 10-7 13-5C15.500-4.500 16-2 14.500-0.500C16.500 1 16 3.500 14 4C14.500 6.500 11.500 7.500 9.500 6C7 7 4 6 2 4.500Z" />
            <path className="mascot-seam" d="M14.500-0.500L10.500-1M14 4L10 3.500" />
            <rect className="mascot-cuff" x="-2" y="-5.500" width="5" height="11" rx="2" />
          </g>
        ))}
      </svg>
    </div>
  );
}
