import assert from 'node:assert/strict';
import { describe, test } from 'node:test';
import {
  NO_PROJECT_FILTERS,
  isProjectFiltered,
  matchesProject,
  pickFeatured,
  typeCounts,
  type ProjectItem,
} from '../../src/lib/project-filter.ts';

const entry: ProjectItem = { type: 'competition', tags: ['python', 'machine learning'] };

describe('project filters', () => {
  test('no filters shows everything', () => {
    assert.equal(matchesProject(entry, NO_PROJECT_FILTERS), true);
    assert.equal(isProjectFiltered(NO_PROJECT_FILTERS), false);
  });

  test('type must match', () => {
    assert.equal(matchesProject(entry, { type: 'competition', stack: [] }), true);
    assert.equal(matchesProject(entry, { type: 'personal', stack: [] }), false);
  });

  test('stack tags combine with OR', () => {
    assert.equal(matchesProject(entry, { type: 'all', stack: ['sql', 'python'] }), true);
    assert.equal(matchesProject(entry, { type: 'all', stack: ['sql'] }), false);
  });

  test('type and stack combine with AND', () => {
    assert.equal(matchesProject(entry, { type: 'personal', stack: ['python'] }), false);
    assert.equal(isProjectFiltered({ type: 'all', stack: ['python'] }), true);
  });

  test('counts projects per type', () => {
    const counts = typeCounts([
      { type: 'research' },
      { type: 'competition' },
      { type: 'research' },
    ]);
    assert.deepEqual(
      [...counts],
      [
        ['research', 2],
        ['competition', 1],
      ],
    );
  });
});

describe('featured project', () => {
  const p = (result?: string) => ({ data: { result } });

  test('none with fewer than two projects', () => {
    assert.equal(pickFeatured([p('Winner')]), undefined);
    assert.equal(pickFeatured([]), undefined);
  });

  test('the newest one with a result', () => {
    const list = [p(), p('  '), p('Finalist'), p('Winner')];
    assert.equal(pickFeatured(list), list[2]);
  });

  test('none when no project has a result', () => {
    assert.equal(pickFeatured([p(), p()]), undefined);
  });
});
