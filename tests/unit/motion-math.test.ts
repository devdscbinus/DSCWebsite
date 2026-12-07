import assert from 'node:assert/strict';
import { describe, test } from 'node:test';
import {
  atomOffset,
  isHot,
  nearBox,
  parseMs,
  proxFalloff,
  quantize,
  revealSettleMs,
  staggerDelay,
} from '../../src/lib/motion-math.ts';
import { splitText } from '../../src/lib/split-text.ts';

describe('delays', () => {
  test('parseMs reads data-d values and falls back on junk', () => {
    assert.equal(parseMs('200'), 200);
    assert.equal(parseMs('0'), 0);
    assert.equal(parseMs(undefined), 0);
    assert.equal(parseMs(''), 0);
    assert.equal(parseMs('soon', 40), 40);
    assert.equal(parseMs('-5', 40), 40);
  });

  test('stagger: rank times step on top of the own delay', () => {
    assert.equal(staggerDelay(0, 70), 0);
    assert.equal(staggerDelay(3, 70), 210);
    assert.equal(staggerDelay(2, 110, 200), 420);
    assert.equal(staggerDelay(-1, 70), 0);
  });

  test('settle time covers the last unit plus the transition', () => {
    assert.equal(revealSettleMs(200, 10, 45, 1400), 2050);
    assert.equal(revealSettleMs(0, 0, 40, 1400), 1400);
  });
});

describe('proximity glow', () => {
  test('falloff: 1 under the pointer, 0 at the radius and beyond', () => {
    assert.equal(proxFalloff(0), 1);
    assert.equal(proxFalloff(220), 0);
    assert.equal(proxFalloff(500), 0);
    assert.equal(proxFalloff(110), 0.5);
  });

  test('the pointer box reaches 240px past the element', () => {
    const box = { left: 100, top: 100, right: 300, bottom: 200 };
    assert.equal(nearBox(150, 150, box), true);
    assert.equal(nearBox(100 - 239, 150, box), true);
    assert.equal(nearBox(100 - 241, 150, box), false);
    assert.equal(nearBox(150, 200 + 241, box), false);
  });

  test('quantize steps by 5% and the glow starts above a third', () => {
    assert.equal(quantize(0.512), 0.5);
    assert.equal(quantize(0.024), 0);
    assert.equal(isHot(0.35), false);
    assert.equal(isHot(0.4), true);
  });
});

describe('atom parallax', () => {
  test('drifts at most 30px against the pointer and rises at 0.08 of the scroll', () => {
    assert.deepEqual(atomOffset(0.5, 0.5, 0), { x: 0, y: 0 });
    assert.equal(atomOffset(0, 0.5, 0).x, 30);
    assert.equal(atomOffset(1, 0.5, 0).x, -30);
    assert.equal(atomOffset(0.5, 1, 0).y, -30);
    assert.equal(atomOffset(0.5, 0.5, 1000).y, -80);
  });
});

describe('splitText', () => {
  test('letters: running index across words, plain text once', () => {
    const r = splitText('to  start.', 'chars');
    assert.equal(r.plain, 'to start.');
    assert.equal(r.count, 8);
    assert.deepEqual(
      r.words.map((w) => w.map((g) => g.c).join('')),
      ['to', 'start.'],
    );
    assert.equal(r.words[1]![0]!.i, 2);
  });

  test('words: one unit per word', () => {
    const r = splitText('Build the future', 'words');
    assert.equal(r.count, 3);
    assert.deepEqual(
      r.words.map((w) => w[0]!.c),
      ['Build', 'the', 'future'],
    );
  });

  test('empty text has no units', () => {
    assert.deepEqual(splitText('  '), { plain: '', words: [], count: 0 });
  });
});
