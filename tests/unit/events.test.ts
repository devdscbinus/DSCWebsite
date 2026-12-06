import assert from 'node:assert/strict';
import { describe, test } from 'node:test';
import {
  countdownParts,
  countdownShort,
  eventJsonLd,
  eventYear,
  formatEventDateTime,
  formatEventRange,
  groupByYear,
  registrationChip,
  splitEvents,
  themeStyle,
  visibleModules,
} from '../../src/lib/events.ts';
import { jsonLdHtml, pickOgImage } from '../../src/lib/seo.ts';
import { renderInline, renderMarkdown } from '../../src/lib/markdown.ts';

const at = (iso: string) => new Date(iso);
const ev = (id: string, date: string, endDate?: string) => ({
  id,
  data: { date: at(date), endDate: endDate ? at(endDate) : undefined },
});
const ids = (list: { id: string }[]) => list.map((e) => e.id);

describe('splitting and grouping events', () => {
  const now = at('2026-12-06T12:00:00+07:00');
  const events = [
    ev('old', '2024-05-01'),
    ev('last-month', '2026-11-01'),
    ev('running', '2026-12-05T09:00:00+07:00', '2026-12-07T17:00:00+07:00'),
    ev('later', '2027-03-01'),
    ev('soon', '2026-12-20'),
  ];

  test('upcoming soonest first; an event is upcoming until it ends', () => {
    const { upcoming, past } = splitEvents(events, now);
    assert.deepEqual(ids(upcoming), ['running', 'soon', 'later']);
    assert.deepEqual(ids(past), ['last-month', 'old']);
  });

  test('past events grouped by WIB year, newest year first', () => {
    const groups = groupByYear(splitEvents(events, now).past);
    assert.deepEqual(
      groups.map((g) => [g.year, ids(g.events)]),
      [
        [2026, ['last-month']],
        [2024, ['old']],
      ],
    );
  });

  test('a New Year’s Eve event at 23:00 WIB stays in its WIB year', () => {
    assert.equal(eventYear(at('2025-12-31T23:00:00+07:00')), 2025);
    // 00:30 WIB on 1 Jan is still 31 Dec in UTC.
    assert.equal(eventYear(at('2026-01-01T00:30:00+07:00')), 2026);
  });
});

describe('dates', () => {
  test('times show in WIB; a bare date shows no time', () => {
    assert.equal(formatEventDateTime(at('2026-10-10T19:00:00+07:00')), '10 Oct 2026, 19:00 WIB');
    assert.equal(formatEventDateTime(at('2026-10-10')), '10 Oct 2026');
  });

  test('ranges collapse when start and end share a day', () => {
    assert.equal(
      formatEventRange(at('2026-10-10T09:00:00+07:00'), at('2026-10-10T17:00:00+07:00')),
      '10 Oct 2026',
    );
    assert.equal(
      formatEventRange(at('2026-10-10T09:00:00+07:00'), at('2026-10-11T17:00:00+07:00')),
      '10 Oct 2026 – 11 Oct 2026',
    );
  });
});

describe('countdown and registration', () => {
  const now = at('2026-12-06T12:00:00Z');

  test('splits the time left into days, hours, minutes, seconds', () => {
    const p = countdownParts(at('2026-12-09T16:05:30Z'), now);
    assert.deepEqual(p, { days: 3, hours: 4, minutes: 5, seconds: 30, done: false });
    assert.equal(countdownShort(p), '3d 4h');
  });

  test('short labels shrink as the deadline nears', () => {
    assert.equal(countdownShort(countdownParts(at('2026-12-06T14:10:00Z'), now)), '2h 10m');
    assert.equal(countdownShort(countdownParts(at('2026-12-06T12:09:00Z'), now)), '9m');
    assert.equal(countdownShort(countdownParts(at('2026-12-06T12:00:20Z'), now)), 'under a minute');
  });

  test('a passed target is done', () => {
    assert.equal(countdownParts(at('2026-12-06T11:59:59Z'), now).done, true);
    assert.equal(countdownParts(now, now).done, true);
  });

  test('the chip says open or closed in words', () => {
    assert.equal(registrationChip(at('2026-12-08T12:00:00Z'), now), 'Registration closes in 2d 0h');
    assert.equal(registrationChip(at('2026-12-01T12:00:00Z'), now), 'Registration closed');
  });
});

describe('modules and themes', () => {
  test('hidden modules are left out, order kept', () => {
    const mods = [
      { type: 'a', hidden: false },
      { type: 'b', hidden: true },
      { type: 'c', hidden: false },
    ];
    assert.deepEqual(
      visibleModules(mods).map((m) => m.type),
      ['a', 'c'],
    );
  });

  test('a theme maps to token variables and classes; no theme, nothing', () => {
    assert.deepEqual(themeStyle(undefined), { classes: [], style: {} });
    assert.deepEqual(
      themeStyle({
        accent: 'dabby-orange',
        heroVariant: 'gradient',
        pattern: 'grid',
        fonts: 'mono-display',
      }),
      {
        classes: ['flagship', 'pattern-grid', 'mono-display'],
        style: { '--accent': 'var(--dabby-orange)' },
      },
    );
  });
});

describe('OG image fallback', () => {
  test('ogImage, then cover, then the site default, then nothing', () => {
    const cover = { src: '/_astro/cover.jpg', alt: 'Cover' };
    assert.equal(
      pickOgImage({ ogImage: '/og/events/x.jpg', ogImageAlt: 'X', cover })?.src,
      '/og/events/x.jpg',
    );
    assert.deepEqual(pickOgImage({ cover, siteDefault: '/og/default.jpg' }), {
      ...cover,
      width: 1200,
      height: 630,
    });
    assert.equal(pickOgImage({ siteDefault: '/og/default.jpg' })?.src, '/og/default.jpg');
    assert.equal(pickOgImage({}), undefined);
  });
});

describe('Event JSON-LD', () => {
  const base = {
    title: 'Sample',
    description: 'A sample.',
    date: at('2030-03-20T09:00:00+07:00'),
    organizer: { name: 'Data Science Club BINUS University' },
  };

  test('only filled fields appear', () => {
    const ld = eventJsonLd(base);
    assert.equal(ld['@type'], 'Event');
    assert.equal(ld.startDate, '2030-03-20T02:00:00.000Z');
    for (const key of ['endDate', 'location', 'image', 'offers', 'sponsor', 'url']) {
      assert.equal(key in ld, false, key);
    }
  });

  test('venue, campus, registration and partners map to schema.org', () => {
    const ld = eventJsonLd({
      ...base,
      venue: 'Hall A',
      campus: 'Alam Sutera',
      partners: ['Example Corp'],
      registration: { url: 'https://forms.gle/x', deadline: at('2030-03-01'), feeText: 'Free' },
    });
    assert.deepEqual(ld.location, {
      '@type': 'Place',
      name: 'Hall A, BINUS University Alam Sutera',
      address: 'Hall A, BINUS University Alam Sutera',
    });
    assert.deepEqual(ld.offers, {
      '@type': 'Offer',
      url: 'https://forms.gle/x',
      validThrough: '2030-03-01T00:00:00.000Z',
      description: 'Free',
    });
    assert.deepEqual(ld.sponsor, [{ '@type': 'Organization', name: 'Example Corp' }]);
  });

  test('serialized safely for a script tag', () => {
    assert.equal(jsonLdHtml({ a: '</script>' }), '{"a":"\\u003c/script>"}');
  });
});

describe('Markdown subset', () => {
  test('escapes HTML', () => {
    assert.equal(renderInline('<b>hi</b>'), '&lt;b&gt;hi&lt;/b&gt;');
  });

  test('bold, italic, code and links', () => {
    assert.equal(
      renderInline('**Bold** and *it* and _it_ and `a<b`'),
      '<strong>Bold</strong> and <em>it</em> and <em>it</em> and <code>a&lt;b</code>',
    );
    assert.equal(
      renderInline('[Form](https://forms.gle/a_b_c)'),
      '<a href="https://forms.gle/a_b_c" target="_blank" rel="noopener noreferrer">Form</a>',
    );
    assert.equal(renderInline('[Join](/join)'), '<a href="/join">Join</a>');
  });

  test('unsafe link schemes stay text', () => {
    assert.equal(renderInline('[x](javascript:alert(1))'), '[x](javascript:alert(1))');
  });

  test('paragraphs, line breaks, lists and headings', () => {
    assert.equal(
      renderMarkdown('One\nline two\n\n- a\n- b\n\n1. x\n2. y\n\n### Head'),
      '<p>One<br />line two</p><ul><li>a</li><li>b</li></ul><ol><li>x</li><li>y</li></ol><h3>Head</h3>',
    );
  });
});
