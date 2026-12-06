import assert from 'node:assert/strict';
import { describe, test } from 'node:test';
import {
  NO_ASSET_FILTERS,
  groupAssets,
  isAssetFiltered,
  isAssetStale,
  matchesAsset,
} from '../../src/lib/assets.ts';

describe('isAssetStale', () => {
  const now = new Date('2026-03-11T00:00:00Z');

  test('never checked is stale', () => {
    assert.equal(isAssetStale(undefined, now), true);
  });

  test('checked within 12 months is fresh', () => {
    assert.equal(isAssetStale(new Date('2025-12-01'), now), false);
    assert.equal(isAssetStale(new Date('2025-03-11'), now), false);
  });

  test('checked more than 12 months ago is stale', () => {
    assert.equal(isAssetStale(new Date('2025-03-10'), now), true);
    assert.equal(isAssetStale(new Date('2024-06-01'), now), true);
  });

  test('a leap day ages like any other date', () => {
    assert.equal(isAssetStale(new Date('2024-02-29'), new Date('2025-02-28')), false);
    assert.equal(isAssetStale(new Date('2024-02-29'), new Date('2025-03-02')), true);
  });
});

describe('groupAssets', () => {
  const items = [
    { category: 'Brand', title: 'Logo files', order: 2 },
    { category: 'Other', title: 'Root', order: 1 },
    { category: 'Brand', title: 'Labels', order: 4 },
    { category: 'Brand', title: 'Colors', order: 2 },
    { category: 'Mascot', title: 'Dabby', order: 3 },
  ];

  test('follows the category order and leaves empty categories out', () => {
    const groups = groupAssets(items, ['Brand', 'Templates', 'Other']);
    assert.deepEqual(
      groups.map((g) => g.category),
      ['Brand', 'Other'],
    );
  });

  test('sorts by order, then title', () => {
    const [brand] = groupAssets(items, ['Brand']);
    assert.deepEqual(
      brand!.items.map((i) => i.title),
      ['Colors', 'Logo files', 'Labels'],
    );
  });
});

describe('asset filters', () => {
  const item = { access: 'members' as const, text: 'Logo files Light and dark Brand SVG, PNG' };

  test('no filters shows everything', () => {
    assert.equal(matchesAsset(item, NO_ASSET_FILTERS), true);
    assert.equal(isAssetFiltered(NO_ASSET_FILTERS), false);
  });

  test('access must match', () => {
    assert.equal(matchesAsset(item, { access: 'members', query: '' }), true);
    assert.equal(matchesAsset(item, { access: 'public', query: '' }), false);
  });

  test('search is case-insensitive and trimmed', () => {
    assert.equal(matchesAsset(item, { access: 'all', query: '  svg ' }), true);
    assert.equal(matchesAsset(item, { access: 'all', query: 'pdf' }), false);
    assert.equal(isAssetFiltered({ access: 'all', query: ' ' }), false);
    assert.equal(isAssetFiltered({ access: 'all', query: 'x' }), true);
  });
});
