import assert from 'node:assert/strict';
import { describe, test } from 'node:test';
import {
  NO_FILTERS,
  keywordId,
  matchesFilters,
  type FilterItem,
} from '../../src/lib/publication-filter.ts';

const paper: FilterItem = {
  title: 'Graph models for campus data',
  authors: 'Ayu Lestari, Budi Santoso',
  keywords: ['graphs', 'nlp'],
  year: '2026',
  type: 'journal-article',
  status: 'verified',
};

describe('publication filters', () => {
  test('no filters shows everything', () => {
    assert.equal(matchesFilters(paper, NO_FILTERS), true);
  });

  test('search is case-insensitive over title, authors and keywords', () => {
    assert.equal(matchesFilters(paper, { ...NO_FILTERS, query: 'CAMPUS' }), true);
    assert.equal(matchesFilters(paper, { ...NO_FILTERS, query: 'santoso' }), true);
    assert.equal(matchesFilters(paper, { ...NO_FILTERS, query: 'NLP' }), true);
    assert.equal(matchesFilters(paper, { ...NO_FILTERS, query: 'vision' }), false);
  });

  test('status, year and type must all match (AND)', () => {
    assert.equal(matchesFilters(paper, { ...NO_FILTERS, status: 'verified', year: '2026' }), true);
    assert.equal(matchesFilters(paper, { ...NO_FILTERS, status: 'verified', year: '2025' }), false);
    assert.equal(matchesFilters(paper, { ...NO_FILTERS, status: 'unreviewed' }), false);
    assert.equal(matchesFilters(paper, { ...NO_FILTERS, type: 'preprint' }), false);
  });

  test('keywords match when any selected keyword is on the paper (OR)', () => {
    assert.equal(matchesFilters(paper, { ...NO_FILTERS, keywords: ['vision', 'nlp'] }), true);
    assert.equal(matchesFilters(paper, { ...NO_FILTERS, keywords: ['vision'] }), false);
  });
});

describe('keyword ids', () => {
  test('a keyword becomes a lowercase-hyphenated fragment id', () => {
    assert.equal(keywordId('Machine learning'), 'keyword-machine-learning');
    assert.equal(keywordId('  C++ / CUDA '), 'keyword-c-cuda');
  });
});
