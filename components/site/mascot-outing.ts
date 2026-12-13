// The mascot's trip to the Blips banner: jump for its bottom edge, haul itself up onto the picture, scramble
// up the star, throw a rope to the dot on the i, climb it and sit there. When the banner closes it ties the
// rope to the pill and swings home on it.
import type { BlipId, BlipState } from "persona-avatars/blips";
import type { Rope } from "./mascot-rope";

type Point = [number, number];

/** What a Blip does while the mascot is standing on it. */
export const EMOTES: Partial<Record<BlipId, BlipState>> = { spark: "working" };

export interface OutingPose {
  hip: Point;
  tilt: number;
  hands: [Point, Point];
  feet: [Point, Point];
  face: "smile" | "blink" | "gasp" | "wince" | "wink";
  /** -1 when the shoes point left. */
  flip: 1 | -1;
  /** Its ends are relative to the same origin as `hip`. */
  rope: Rope | null;
}

/** When each part begins, in ms. */
const JUMP = 260;
const HANG = 640;
const PULL = 1050;
const REST = 1600;
const SCRAMBLE = 1850;
const ON_STAR = 2800;
const THROW = 3150;
const CLIMB_ROPE = 3650;
const MOUNT = 5450;
const SIT = 5950;
/** Settled on the dot, it lets the rope go. */
const DROP = 6500;
const GONE = 7500;
const HOP_MS = 620;
/** The way home from up high: throw the rope, push off, swing, land while the rope falls. */
const TIE = 240;
const PUSH = 520;
const SWING = 1220;
const LANDED = 1750;
/** How far out to the left the swing starts, in radians. */
const WIDE = -0.95;

const clamp = (v: number, min = 0, max = 1) => Math.max(min, Math.min(max, v));
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const ease = (t: number) => t * t * (3 - 2 * t);
const hemp = (top: Point, bottom: Point, slack: number, opacity = 1): Rope => ({ top, bottom, slack, opacity });
const arc = (from: Point, to: Point, height: number, t: number): Point => [mix(from[0], to[0], t), mix(from[1], to[1], t) - height * 4 * t * (1 - t)];

/** The top of the star, relative to `origin`. */
function starTop(card: Element, origin: DOMRect): Point | null {
  const path = card.querySelector<SVGPathElement>('[data-pa-blip="spark"] [data-part="work"] > path');
  const matrix = path?.getScreenCTM();
  if (!path || !matrix) return null;
  const length = path.getTotalLength();
  let best: Point | null = null;
  for (let i = 0; i < 240; i++) {
    const p = path.getPointAtLength((length * i) / 240).matrixTransform(matrix);
    if (!best || p.y - origin.top < best[1]) best = [p.x - origin.left, p.y - origin.top];
  }
  return best;
}

/** `scale` is screen pixels per drawing unit; `seat` is where the mascot sits, relative to `anchor`. */
export function createOuting(scale: number, anchor: Element, seat: () => Point, onReach: (id: BlipId | null) => void) {
  let card: Element | null = null;
  let startedAt = 0;
  let leftAt = 0;
  let leftFrom: Point | null = null;
  /** Asked to go out again before getting home. */
  let again = false;
  let star: Point | null = null;
  let reached: BlipId | null = null;
  let last: Point = [0, 0];
  const reach = (id: BlipId | null) => {
    if (id !== reached) onReach((reached = id));
  };

  const rise = 17 * scale;
  const pose = (hip: Point, tilt: number, hands: [Point, Point], feet: [Point, Point], face: OutingPose["face"] = "smile", flip: 1 | -1 = -1, rope: OutingPose["rope"] = null): OutingPose => {
    last = hip;
    return { hip, tilt, hands, feet, face, flip, rope };
  };
  const standing: [Point, Point] = [[-6, 17], [6, 17]];
  const down: [Point, Point] = [[-13, -1], [13, -1]];
  const up: [Point, Point] = [[-17, -27], [19, -29]];
  const tucked: [Point, Point] = [[-9, 9], [10, 10]];

  return {
    start(banner: Element, now: number) {
      // Halfway home: finish the trip first, rather than jumping there.
      if (card && leftAt) {
        again = true;
        return;
      }
      card = banner;
      startedAt = now;
      leftAt = 0;
      leftFrom = null;
      star = null;
      reach(null);
    },
    stop(now: number) {
      again = false;
      if (!card || leftAt) return;
      leftAt = now;
      leftFrom = last;
      reach(null);
    },
    get out() {
      return card !== null;
    },
    pose(now: number): OutingPose | null {
      if (!card) return null;
      const home = seat();

      if (leftAt) {
        const t = now - leftAt;
        const from = leftFrom ?? home;
        // Still low down, a hop will do; from higher up it takes the rope.
        const high = home[1] - from[1] > 60;
        if (t >= (high ? LANDED : HOP_MS) || Math.hypot(from[0] - home[0], from[1] - home[1]) < 2) {
          leftAt = 0;
          leftFrom = null;
          if (again) {
            again = false;
            startedAt = now;
            star = null;
          } else card = null;
          return card ? pose(home, -8, down, standing, "gasp") : null;
        }
        if (!high) return pose(arc(from, home, 30, t / HOP_MS), mix(-12, 0, t / HOP_MS), up, tucked);

        const origin = anchor.getBoundingClientRect();
        const pill = card.parentElement?.querySelector(".announce")?.getBoundingClientRect();
        const knot: Point = pill ? [pill.left + pill.width / 2 - origin.left, pill.bottom - origin.top - 4] : [home[0] - 130, home[1] - 320];
        const arm = 29 * scale;
        // The hips travel a circle round the knot, which ends exactly on the seat.
        const radius = Math.hypot(home[0] - knot[0], home[1] - knot[1]);
        const end = Math.atan2(home[0] - knot[0], home[1] - knot[1]);
        const round = (angle: number, r = radius): Point => [knot[0] + Math.sin(angle) * r, knot[1] + Math.cos(angle) * r];
        const grip = (hip: Point, at: Point): [Point, Point] => {
          const hand: Point = [(at[0] - hip[0]) / scale, (at[1] - hip[1]) / scale];
          return [hand, hand];
        };

        if (t < TIE) {
          const p = ease(t / TIE);
          const hand: Point = [from[0], from[1] - arm];
          return pose(from, -8, [[-12, -26], [14, -32]], standing, "smile", -1, hemp(arc(hand, knot, 30, p), hand, 22 * (1 - p) + 3));
        }
        if (t < PUSH) {
          const p = ease((t - TIE) / (PUSH - TIE));
          const hip = arc(from, round(WIDE), 18, p);
          const at: Point = [hip[0] + (knot[0] - hip[0]) * (arm / radius), hip[1] + (knot[1] - hip[1]) * (arm / radius)];
          return pose(hip, 30 * p, grip(hip, at), tucked, "gasp", 1, hemp(knot, at, 16 * (1 - p) + 2));
        }
        if (t < SWING) {
          // A pendulum: slow at the top, quickest at the bottom.
          const p = (1 - Math.cos((Math.PI * (t - PUSH)) / (SWING - PUSH))) / 2;
          const angle = mix(WIDE, end, p);
          const hip = round(angle);
          const at = round(angle, radius - arm);
          const trail = Math.sin(Math.PI * p);
          return pose(hip, (-angle * 180) / Math.PI * 0.6, grip(hip, at), [[-8 - 7 * trail, 12 - 3 * trail], [7 - 7 * trail, 14 - 4 * trail]], "smile", 1, hemp(knot, at, 2));
        }
        // Lets go, sinks a little, and the rope drops away.
        const p = (t - SWING) / (LANDED - SWING);
        const dip = Math.sin(Math.PI * clamp(p * 2)) * 4;
        const loose = round(end, radius - arm);
        return pose([home[0], home[1] + dip], 0, down, standing, p < 0.35 ? "wince" : "wink", 1, hemp([knot[0], knot[1] + 160 * p * p], [loose[0], loose[1] + 70 * p * p], 8 + 30 * p, 1 - p * p));
      }

      const t = now - startedAt;
      if (t < JUMP) return pose(home, -8, down, standing, "gasp");

      const origin = anchor.getBoundingClientRect();
      const box = card.getBoundingClientRect();
      const edge = box.bottom - origin.top;
      // It goes up beside the star.
      const at = box.left - origin.left + box.width * 0.81;
      const hanging: Point = [at, edge + 29 * scale];
      /** Keeps the gloves on the edge while the body moves past them. */
      const gripping = (hipY: number): [Point, Point] => {
        const dy = (edge - hipY) / scale;
        return [[-15, dy], [3, dy]];
      };

      if (t < HANG) {
        const p = (t - JUMP) / (HANG - JUMP);
        return pose(arc(home, hanging, 26, p), -6, up, tucked, "gasp");
      }
      if (t < PULL) {
        // Dangling, legs kicking.
        const kick = Math.sin((t - HANG) / 55) * 6;
        return pose(hanging, kick * 1.2, gripping(hanging[1]), [[-6 + kick, 15], [6 - kick, 15]], "wince");
      }
      const onEdge = edge - rise - 2;
      if (t < REST) {
        const p = (t - PULL) / (REST - PULL);
        const hipY = mix(hanging[1], onEdge, ease(p));
        const knee = Math.sin(Math.PI * p);
        return pose([at, hipY], 16 * knee, gripping(hipY), [[-6, 16], [8 + 12 * knee, mix(16, 4, knee)]], p < 0.85 ? "wince" : "smile");
      }
      if (t < SCRAMBLE) return pose([at, onEdge], 0, [[-14, -18], [14, -2]], standing, "blink");

      // Measured once the Blips have finished popping up.
      star ??= starTop(card, origin) ?? [box.left - origin.left + box.width * 0.72, edge - box.height * 0.35];
      const perch: Point = [star[0], star[1] - rise + 2];
      if (t < ON_STAR) {
        const p = (t - SCRAMBLE) / (ON_STAR - SCRAMBLE);
        // Up in four heaves, gloves taking turns above its head.
        const heaves = p * 4;
        const step = (Math.floor(heaves) + clamp((heaves % 1) * 1.6)) / 4;
        const turn = Math.floor(heaves) % 2;
        return pose([mix(at, perch[0], p * p), mix(onEdge, perch[1], step)], -11 + turn * 6, turn ? [[-14, -16], [14, -31]] : [[-12, -33], [12, -14]], turn ? [[-8, 9], [7, 17]] : [[-7, 17], [9, 9]], heaves % 1 < 0.5 ? "wince" : "smile");
      }
      reach("spark");

      const i = card.querySelector(".blips-dot")?.getBoundingClientRect();
      const dot: Point = i ? [i.left + i.width / 2 - origin.left, i.top - origin.top] : [at, edge - box.height + 20];
      const knot: Point = [dot[0], dot[1] + 5];
      if (t < THROW) return pose(perch, -6, [[-13, -8], [13, -8]], standing, "gasp");
      /** The rope's loose end hangs a little below the star's tip. */
      const tail: Point = [perch[0], star[1] + 6];
      if (t < CLIMB_ROPE) {
        const p = ease((t - THROW) / (CLIMB_ROPE - THROW));
        const hand: Point = [perch[0], perch[1] - 12];
        // Swung up from its hand until it catches on the dot.
        return pose(perch, -10 + 14 * p, [[-10, -24], [16, -34]], standing, "smile", -1, hemp(arc(hand, knot, 26, p), hand, 26 * (1 - p) + 3));
      }

      const hung: Point = [knot[0], knot[1] + 34 * scale];
      if (t < MOUNT) {
        const p = (t - CLIMB_ROPE) / (MOUNT - CLIMB_ROPE);
        const pulls = p * 6;
        const step = (Math.floor(pulls) + ease(clamp((pulls % 1) * 1.5))) / 6;
        const turn = Math.floor(pulls) % 2;
        const x = mix(perch[0], hung[0], step);
        const y = mix(perch[1], hung[1], step);
        // The gloves hold the rope above its head, so work out where the rope is at each height.
        const on = (dy: number): Point => [(mix(knot[0], tail[0], clamp((y + dy * scale - knot[1]) / (tail[1] - knot[1]))) - x) / scale, dy];
        reach(null);
        const sway = Math.sin(t / 190) * 5;
        return pose([x, y], sway, [on(turn ? -22 : -34), on(turn ? -34 : -22)], turn ? [[-3, 9], [4, 15]] : [[-3, 15], [4, 9]], pulls % 1 < 0.5 ? "wince" : "smile", -1, hemp(knot, tail, 2 + Math.sin(t / 190) * 2.5));
      }
      reach(null);

      const sitting: Point = [dot[0], dot[1] - 1];
      if (t < SIT) {
        const p = ease((t - MOUNT) / (SIT - MOUNT));
        const hip = arc(hung, sitting, 14, p);
        const grip: Point = [0, (knot[1] - hip[1]) / scale];
        return pose(hip, 14 * Math.sin(Math.PI * p), [grip, grip], tucked, "wince", 1, hemp(knot, tail, 6 * p + 2));
      }
      // Sat on the dot, legs swinging over the front.
      const swing = Math.cos(((t - SIT) * 2 * Math.PI) / 1600);
      // It slips off, gathers speed and fades as it falls.
      const fall = clamp((t - DROP) / (GONE - DROP));
      const rope = t < GONE ? hemp([knot[0] + 18 * fall, knot[1] + 190 * fall * fall], [tail[0] - 6 * fall, tail[1] + 90 * fall * fall], 8 + Math.sin((t - SIT) / 160) * 4 * (1 - fall) + 30 * fall, 1 - fall * fall) : null;
      const wave = (t - SIT) % 3600 < 900 ? Math.sin((t - SIT) / 90) * 7 : null;
      return pose(sitting, Math.sin((t - SIT) / 700) * 4, [[-13, -1], wave === null ? [13, -1] : [20 + wave, -34]], [[-7 - 2 * swing, 13 - 5 * swing], [7 - 2 * swing, 13 + 5 * swing]], wave === null ? "smile" : "wink", 1, rope);
    },
  };
}
