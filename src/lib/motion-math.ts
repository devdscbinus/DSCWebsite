// Pure math for the shared motion (src/scripts/motion.ts, proximity.ts). Kept out of
// the scripts so it is unit-tested (tests/unit/motion-math.test.ts).

/** Proximity glow: the pointer box around an element and the falloff radius, in px. */
export const PROX_BOX = 240;
export const PROX_RADIUS = 220;

export const clamp = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v));

/** "200" → 200; anything that is not a finite, non-negative number → the fallback. */
export function parseMs(value: string | null | undefined, fallback = 0): number {
  if (value == null || value.trim() === '') return fallback;
  const n = Number(value);
  return Number.isFinite(n) && n >= 0 ? n : fallback;
}

/** Delay of the `rank`-th item of a stagger group (rank 0 = no extra delay). */
export function staggerDelay(rank: number, step: number, base = 0): number {
  return base + Math.max(0, rank) * step;
}

/**
 * How long after the reveal starts the element counts as settled (its transitions
 * are done, so the delay can be dropped and later effects can measure it).
 */
export function revealSettleMs(delay: number, units: number, step: number, tail: number): number {
  return delay + units * step + tail;
}

/** 0..1: 1 under the pointer, 0 at `radius` px or more. */
export function proxFalloff(distance: number, radius = PROX_RADIUS): number {
  return clamp(1 - distance / radius, 0, 1);
}

export interface Box {
  left: number;
  top: number;
  right: number;
  bottom: number;
}

/** Is the point within `pad` px of the box (the area where letters react)? */
export function nearBox(x: number, y: number, box: Box, pad = PROX_BOX): boolean {
  return x > box.left - pad && x < box.right + pad && y > box.top - pad && y < box.bottom + pad;
}

/** Rounds a falloff to 5% steps so a frame only writes styles when something changed. */
export const quantize = (k: number) => Math.round(k * 20) / 20;

/** The glow switches on above a third of the falloff. */
export const isHot = (k: number) => k > 0.35;

/**
 * Ambient atom: drifts ±30px against the pointer (nx, ny in 0..1 across the viewport)
 * and rises at 0.08 × the scroll distance.
 */
export function atomOffset(nx: number, ny: number, scroll: number): { x: number; y: number } {
  return { x: (0.5 - nx) * 60, y: (0.5 - ny) * 60 - scroll * 0.08 };
}
