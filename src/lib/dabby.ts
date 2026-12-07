// Pure math for Dabby's aura, poke burst and trail (Home). The DOM side lives in
// src/scripts/home.ts and src/components/home/HomeDabby.astro.
const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));

/** Aura strength at rest (0 to 1), so the rings are always faintly there. */
export const AURA_REST = 0.3;
/** Flight speed in px per frame at which the aura reaches full strength. */
export const AURA_FULL_SPEED = 14;
/** Steps the written intensity snaps to, so the custom property changes rarely. */
export const AURA_STEPS = 20;

/**
 * Aura intensity from Dabby's flight speed (px per frame) and the poke boost (1 right
 * after a poke, decaying to 0). Snapped to AURA_STEPS so the caller can write it only when
 * it really changes.
 */
export function auraIntensity(speed: number, boost: number): number {
  const fly = clamp(speed / AURA_FULL_SPEED, 0, 1) * 0.45;
  const v = clamp(AURA_REST + fly + clamp(boost, 0, 1) * (1 - AURA_REST), 0, 1);
  return Math.round(v * AURA_STEPS) / AURA_STEPS;
}

/** The poke boost decaying toward 0, per 60fps frame. */
export function decayBoost(boost: number, frames = 1): number {
  const next = boost * Math.pow(0.97, frames);
  return next < 0.01 ? 0 : next;
}

export interface BurstParticle {
  /** End offset from Dabby's center, px. */
  dx: number;
  dy: number;
  /** Diameter, px. */
  size: number;
  /** Delay before it leaves, ms. */
  delay: number;
  /** Whether it is drawn as a cross spark rather than a dot. */
  spark: boolean;
}

/** Longest travel of a burst particle, px. */
export const BURST_REACH = 150;

/**
 * Particles for a poke burst: evenly spread angles with jitter, varied reach and size.
 * `rand` is injectable (defaults to Math.random) so the result can be tested.
 */
export function burstParticles(count = 40, rand: () => number = Math.random): BurstParticle[] {
  return Array.from({ length: count }, (_, i) => {
    const angle = ((i + rand() * 0.8) / count) * Math.PI * 2;
    const reach = BURST_REACH * (0.35 + rand() * 0.65);
    return {
      dx: Math.round(Math.cos(angle) * reach * 10) / 10,
      dy: Math.round(Math.sin(angle) * reach * 10) / 10,
      size: Math.round((2 + rand() * 3.4) * 10) / 10,
      delay: Math.round(rand() * 80),
      spark: rand() < 0.3,
    };
  });
}

/** Trail dot opacity: faint at the head, none at the tail, scaled by speed (px per frame). */
export function trailOpacity(index: number, count: number, speed: number): number {
  if (speed < 3) return 0;
  const strength = clamp((speed - 3) / 9, 0, 1);
  return Math.round(strength * (1 - index / count) * 0.7 * 100) / 100;
}
