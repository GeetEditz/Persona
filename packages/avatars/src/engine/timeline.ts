/**
 * Every motion value lives here. CSS keyframes are generated from it (css.ts), and frame-by-frame
 * export will read the same tables, so the two cannot drift apart.
 */
import type { AvatarState } from "./types.js";

export interface Pose {
  gaze?: readonly [number, number];
  brows?: number;
  /** Head tilt in degrees. */
  tilt?: number;
}

export const POSES: Readonly<Record<AvatarState, Pose>> = {
  idle: {},
  happy: {},
  talking: {},
  thinking: { gaze: [1.7, -1.4], brows: -1.4 },
  listening: { brows: -1, tilt: 3 },
};

export const BREATHE = { seconds: 4.5, lift: 1.5 };
export const BLINK_MS = 110;

/** How far the eyes and head move when following a point: viewBox units and degrees. */
export const TRACK = { ix: 1.5, down: 0.6, up: 0.35, rot: 3, hx: 0.9, hy: 0.7 };

/** The brand mark's eyes have no lids to hide behind, so its dots travel further. */
export const MARK_TRACK = { ix: 1.8, down: 1.1, up: 1.1 };

/** The catch-light moves this share of the iris travel, so it reads as a fixed light. */
export const CATCH = 0.3;

/** Iris offset for a gaze of -1 to 1 on each axis. Far less vertical travel, least of all upward. */
export function irisOffset(x: number, y: number, range: { ix: number; down: number; up: number } = TRACK): [number, number] {
  return [x * range.ix, y * (y < 0 ? range.up : range.down)];
}

/** Seconds between blinks, per loop. Irregular on purpose; every gap is within 2.5-6.5s. */
export const BLINK_GAPS: readonly (readonly number[])[] = [
  [3.1, 5.6, 2.7],
  [4.4, 2.6, 6.2, 3.3],
  [5.9, 3.4, 4.8, 2.9],
  [2.8, 6.4, 3.7, 5.1, 2.5],
];

/** [percent of loop, x, y] */
export const GLANCE = {
  seconds: 11,
  stops: [[0, 0, 0], [22, 0, 0], [24, 1.3, 0], [33, 1.3, 0], [35, 0, 0], [61, 0, 0], [63, -1.3, 0.3], [70, -1.3, 0.3], [72, 0, 0], [100, 0, 0]] as const,
};
export const SMILE = { seconds: 14, inAt: 62, holdFrom: 65, holdTo: 80, outAt: 83 };
export const GLINT = { seconds: 6, sweepTo: 12, travel: 52 };
export const TALK = { seconds: 0.72, frames: ["talk1", "talk2", "talk1", "talk3", "talk2", "neutral"] as const };

/** Animation start offsets, one per data-pa-phase value, so a group never moves in step. */
export const PHASES = [0, 1.7, 3.1, 4.9, 6.3, 7.8, 9.4, 11.2] as const;

/** The brand mark reuses the values above; these are the few it adds. Units are its 64 unit grid. */
export const MARK = {
  squish: 1.015,
  /** Lean and breathing pivot: the bottom of the blob. */
  foot: [32, 62] as const,
  hoverLift: -1.2,
  hoverBrows: -1.6,
  loading: { gaze: [2.6, -2.4] as const, brows: -1.8, beatSeconds: 1.6, raiseSeconds: 3.2 },
  confused: { gaze: 1.8, brows: -2, seconds: 2.8 },
  introSeconds: 1.2,
};
