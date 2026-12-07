import assert from 'node:assert/strict';
import { describe, test } from 'node:test';
import {
  countWord,
  dabbyLeg,
  eventsLetterOffset,
  homeStats,
  marqueeAdvance,
  marqueeDirection,
  marqueeSpeed,
  pickFeaturedEvents,
  pinProgress,
  trackPosition,
  trackStopProgress,
  wordOpacity,
} from '../../src/lib/home.ts';

const at = (iso: string) => new Date(iso);
const ev = (id: string, date: string, endDate?: string) => ({
  id,
  data: { date: at(date), endDate: endDate ? at(endDate) : undefined },
});

describe('featured events', () => {
  const now = at('2026-10-01T00:00:00Z');

  test('upcoming first (soonest first), then the most recent past ones', () => {
    const events = [
      ev('old', '2025-01-01'),
      ev('later', '2026-12-01'),
      ev('recent', '2026-09-01'),
      ev('soon', '2026-10-05'),
    ];
    assert.deepEqual(
      pickFeaturedEvents(events, now).map((e) => e.id),
      ['soon', 'later', 'recent', 'old'],
    );
  });

  test('an event still running counts as upcoming', () => {
    const events = [ev('past', '2026-09-20'), ev('running', '2026-09-30', '2026-10-02')];
    assert.deepEqual(
      pickFeaturedEvents(events, now).map((e) => e.id),
      ['running', 'past'],
    );
  });

  test('keeps at most four', () => {
    const events = ['01', '02', '03', '04', '05', '06'].map((m) => ev(m, `2025-${m}-01`));
    assert.deepEqual(
      pickFeaturedEvents(events, now).map((e) => e.id),
      ['06', '05', '04', '03'],
    );
  });
});

describe('home numbers', () => {
  test('founded year counts up from a nearby year; counts start at zero', () => {
    assert.deepEqual(homeStats({ founded: 2022, board: 16, campuses: 2, events: 27 }), [
      { value: 2022, from: 1990, label: 'Founded' },
      { value: 27, from: 0, label: 'Events' },
      { value: 16, from: 0, label: 'Board members' },
      { value: 2, from: 0, label: 'Campuses' },
    ]);
  });

  test('a count of zero is left out rather than shown as 0', () => {
    assert.deepEqual(
      homeStats({ founded: 2022, board: 16, campuses: 2, events: 0 }).map((s) => s.label),
      ['Founded', 'Board members', 'Campuses'],
    );
  });
});

describe('pinned scenes', () => {
  // A 3000px section starting at 1000px, in an 800px viewport: 2200px of pinned scroll.
  const box = { top: 1000, height: 3000 };

  test('progress is 0 before the pin, 1 after it, linear in between', () => {
    assert.equal(pinProgress(500, box, 800), 0);
    assert.equal(pinProgress(1000, box, 800), 0);
    assert.equal(pinProgress(2100, box, 800), 0.5);
    assert.equal(pinProgress(3200, box, 800), 1);
    assert.equal(pinProgress(9000, box, 800), 1);
  });

  test('a section no taller than the viewport never pins', () => {
    assert.equal(pinProgress(1200, { top: 1000, height: 700 }, 800), 0);
  });
});

describe('event track', () => {
  // Card centres relative to the viewport centre.
  const shifts = [0, 400, 800];

  test('holds the first card, then the last, around the scroll window', () => {
    assert.deepEqual(trackPosition(0, shifts), { shift: 0, index: 0 });
    assert.deepEqual(trackPosition(1, shifts), { shift: 800, index: 2 });
  });

  test('each card holds centred for a while before the track eases on', () => {
    // Window 0.04–0.84 split into two stops: 0.44 is exactly the second card.
    assert.deepEqual(trackPosition(0.44, shifts), { shift: 400, index: 1 });
    // Just after a stop the track hasn't moved yet.
    assert.deepEqual(trackPosition(0.48, shifts), { shift: 400, index: 1 });
    // Halfway between stops it is halfway between cards.
    assert.deepEqual(trackPosition(0.64, shifts), { shift: 600, index: 2 });
  });

  test('one card or none never moves', () => {
    assert.deepEqual(trackPosition(0.5, [120]), { shift: 0, index: 0 });
    assert.deepEqual(trackPosition(0.5, []), { shift: 0, index: 0 });
  });
});

describe('event track buttons', () => {
  test('the scroll stop for each card centres that card', () => {
    const shifts = [0, 400, 800, 1200];
    for (let k = 0; k < shifts.length; k++) {
      assert.equal(trackPosition(trackStopProgress(k, shifts.length), shifts).index, k);
    }
  });
});

describe('statement words', () => {
  test('words light up in reading order as the pin progresses', () => {
    // 10 words: at 0 all are dim (0.16), at the end all are lit.
    assert.equal(wordOpacity(0, 0, 10), 0.16);
    assert.equal(wordOpacity(1, 9, 10), 1);
    // Partway, earlier words are brighter than later ones.
    assert.ok(wordOpacity(0.4, 2, 10) > wordOpacity(0.4, 5, 10));
    assert.equal(wordOpacity(0.4, 2, 10), 1);
    assert.equal(wordOpacity(0.4, 8, 10), 0.16);
  });
});

describe("Dabby's journey", () => {
  // Section tops (px) in page order.
  const stops = [
    { key: 'hero', top: 0 },
    { key: 'statement', top: 1000 },
    { key: 'events', top: 3000 },
  ];

  test('stays at a section waypoint for most of the section', () => {
    // Probe point (scroll + half a viewport) early in the statement section.
    assert.deepEqual(dabbyLeg(1200, stops), { from: 'statement', to: 'events', k: 0 });
  });

  test('flies to the next waypoint near the end of a section', () => {
    const leg = dabbyLeg(2900, stops);
    assert.equal(leg.from, 'statement');
    assert.equal(leg.to, 'events');
    assert.ok(leg.k > 0.9 && leg.k <= 1);
  });

  test('before the first and after the last section he stays put', () => {
    assert.deepEqual(dabbyLeg(-50, stops), { from: 'hero', to: 'hero', k: 0 });
    assert.deepEqual(dabbyLeg(5000, stops), { from: 'events', to: 'events', k: 0 });
  });
});

describe('count words', () => {
  test('small counts are spelled out, capitalised for a heading', () => {
    assert.equal(countWord(8), 'Eight');
    assert.equal(countWord(1), 'One');
    assert.equal(countWord(12), 'Twelve');
  });

  test('larger counts stay numerals', () => {
    assert.equal(countWord(13), '13');
  });
});

describe('events word and marquee', () => {
  test('letters spread outward from the centre as the pin progresses', () => {
    assert.equal(eventsLetterOffset(0, 6, 0), 0);
    assert.equal(eventsLetterOffset(0, 6, 1), -0.35);
    assert.equal(eventsLetterOffset(5, 6, 1), 0.35);
    assert.equal(eventsLetterOffset(2, 5, 1), 0);
    assert.equal(eventsLetterOffset(0, 6, 2), eventsLetterOffset(0, 6, 1));
  });

  test('marquee speed grows with scroll speed, capped', () => {
    assert.equal(marqueeSpeed(0), 1.1);
    assert.equal(marqueeSpeed(-10), 6.1);
    assert.equal(marqueeSpeed(1000), 31.1);
  });

  test('direction follows the scroll and holds when still', () => {
    assert.equal(marqueeDirection(-1, 8), -1);
    assert.equal(marqueeDirection(-1, -8), 1);
    assert.equal(marqueeDirection(1, 0.1), 1);
    assert.equal(marqueeDirection(-1, 0), -1);
  });

  test('advance wraps into one set width', () => {
    assert.ok(Math.abs(marqueeAdvance(0, 0, -1, 100) - -1.1) < 1e-9);
    const wrapped = marqueeAdvance(-99.5, 0, -1, 100);
    assert.ok(Math.abs(wrapped - -0.6) < 1e-9);
    const right = marqueeAdvance(-0.5, 0, 1, 100);
    assert.ok(right <= 0 && right > -100);
    assert.equal(marqueeAdvance(5, 0, 1, 0), 0);
  });
});
