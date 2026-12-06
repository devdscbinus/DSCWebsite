import assert from 'node:assert/strict';
import { describe, test } from 'node:test';
import { joinRedirectTarget, recruitmentByTier, sectionNumbers } from '../../src/lib/join.ts';

const URL = 'https://student-activity.binus.ac.id/example';

describe('joinRedirectTarget', () => {
  test('is off by default', () => {
    assert.equal(joinRedirectTarget({ joinUrl: URL, joinRedirect: false }), null);
  });

  test('points at the BINUS registration when on', () => {
    assert.equal(joinRedirectTarget({ joinUrl: URL, joinRedirect: true }), URL);
  });
});

describe('recruitmentByTier', () => {
  const at = (iso: string) => new Date(iso);

  test('groups by tier, soonest deadline first', () => {
    const map = recruitmentByTier([
      { id: 'a2', tier: 'Activist' as const, deadline: at('2030-03-01') },
      { id: 'p1', tier: 'Pengurus' as const, deadline: at('2030-02-01') },
      { id: 'a1', tier: 'Activist' as const, deadline: at('2030-01-01') },
    ]);
    assert.deepEqual(
      map.get('Activist')?.map((e) => e.id),
      ['a1', 'a2'],
    );
    assert.deepEqual(
      map.get('Pengurus')?.map((e) => e.id),
      ['p1'],
    );
  });

  test('ignores entries without a tier and the Member tier', () => {
    const map = recruitmentByTier([
      { tier: undefined, deadline: at('2030-01-01') },
      { tier: 'Member' as const, deadline: at('2030-01-01') },
    ]);
    assert.equal(map.size, 0);
  });

  test('does not reorder the input', () => {
    const input = [
      { tier: 'Activist' as const, deadline: at('2030-02-01') },
      { tier: 'Activist' as const, deadline: at('2030-01-01') },
    ];
    recruitmentByTier(input);
    assert.equal(input[0]!.deadline.toISOString(), at('2030-02-01').toISOString());
  });
});

describe('sectionNumbers', () => {
  test('numbers only the shown sections, in order', () => {
    const n = sectionNumbers(['hero', false, 'vision', 'join']);
    assert.equal(n('hero'), '(01)');
    assert.equal(n('vision'), '(02)');
    assert.equal(n('join'), '(03)');
  });

  test('throws for a section that is not shown', () => {
    const n = sectionNumbers(['hero', false]);
    assert.throws(() => n('values'), /not shown/);
  });
});
