import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  AURA_REST,
  BURST_REACH,
  auraIntensity,
  burstParticles,
  decayBoost,
  trailOpacity,
} from '../../src/lib/dabby.ts';

test('aura rests at its base strength and grows with speed', () => {
  assert.equal(auraIntensity(0, 0), AURA_REST);
  assert.ok(auraIntensity(7, 0) > auraIntensity(0, 0));
  assert.ok(auraIntensity(100, 0) <= 1);
});

test('a poke lifts the aura to full, then it settles back', () => {
  assert.equal(auraIntensity(0, 1), 1);
  let boost = 1;
  for (let i = 0; i < 400; i++) boost = decayBoost(boost);
  assert.equal(boost, 0);
  assert.equal(auraIntensity(0, boost), AURA_REST);
});

test('aura intensity is snapped so tiny speed changes write nothing', () => {
  assert.equal(auraIntensity(0.1, 0), auraIntensity(0.2, 0));
});

test('burst makes the requested count within reach, deterministic for a given rand', () => {
  let n = 0;
  const rand = () => ((n++ * 37) % 100) / 100;
  const a = burstParticles(40, rand);
  n = 0;
  const b = burstParticles(40, rand);
  assert.equal(a.length, 40);
  assert.deepEqual(a, b);
  for (const p of a) {
    assert.ok(Math.hypot(p.dx, p.dy) <= BURST_REACH + 0.5);
    assert.ok(p.size >= 2 && p.size <= 5.4);
    assert.ok(p.delay >= 0 && p.delay <= 80);
  }
});

test('burst spreads over the whole circle', () => {
  const ps = burstParticles(40, () => 0.5);
  assert.ok(ps.some((p) => p.dx > 0) && ps.some((p) => p.dx < 0));
  assert.ok(ps.some((p) => p.dy > 0) && ps.some((p) => p.dy < 0));
});

test('trail is off when slow and fades toward the tail', () => {
  assert.equal(trailOpacity(0, 6, 1), 0);
  assert.ok(trailOpacity(0, 6, 12) > trailOpacity(5, 6, 12));
  assert.ok(trailOpacity(0, 6, 50) <= 0.7);
});
