import assert from 'node:assert/strict';
import { describe, test } from 'node:test';
import {
  NO_ARTICLE_FILTERS,
  isArticleFiltered,
  keepReading,
  matchesArticle,
  pickLatest,
  readProgress,
  readingMinutes,
  tagCounts,
  type ArticleItem,
} from '../../src/lib/article-filter.ts';

const item: ArticleItem = {
  title: 'Workshop Recap',
  summary: 'From notebook to deployment.',
  tags: ['Education Program', 'DSC Program'],
};

describe('article filters', () => {
  test('no filters shows everything', () => {
    assert.equal(matchesArticle(item, NO_ARTICLE_FILTERS), true);
    assert.equal(isArticleFiltered(NO_ARTICLE_FILTERS), false);
  });

  test('a tag matches any of the article tags', () => {
    assert.equal(matchesArticle(item, { tag: 'DSC Program', query: '' }), true);
    assert.equal(matchesArticle(item, { tag: 'Competition', query: '' }), false);
  });

  test('search looks in title and summary, ignoring case and outer spaces', () => {
    assert.equal(matchesArticle(item, { tag: 'all', query: ' RECAP ' }), true);
    assert.equal(matchesArticle(item, { tag: 'all', query: 'deployment' }), true);
    assert.equal(matchesArticle(item, { tag: 'all', query: 'kaggle' }), false);
  });

  test('tag and search combine with AND', () => {
    assert.equal(matchesArticle(item, { tag: 'Competition', query: 'recap' }), false);
    assert.equal(matchesArticle(item, { tag: 'DSC Program', query: 'recap' }), true);
  });

  test('a blank search is not a filter', () => {
    assert.equal(isArticleFiltered({ tag: 'all', query: '   ' }), false);
    assert.equal(isArticleFiltered({ tag: 'Tutorial', query: '' }), true);
  });

  test('tag counts count an article once per tag', () => {
    const counts = tagCounts([
      { tags: ['Competition'] },
      { tags: ['Competition', 'Competition', 'Tutorial'] },
      { tags: [] },
    ]);
    assert.deepEqual(
      [...counts],
      [
        ['Competition', 2],
        ['Tutorial', 1],
      ],
    );
  });
});

describe('picking', () => {
  test('Latest needs two articles, then takes the newest and the next two', () => {
    assert.deepEqual(pickLatest([]), { runners: [] });
    assert.deepEqual(pickLatest(['a']), { runners: [] });
    assert.deepEqual(pickLatest(['a', 'b']), { featured: 'a', runners: ['b'] });
    assert.deepEqual(pickLatest(['a', 'b', 'c', 'd']), { featured: 'a', runners: ['b', 'c'] });
  });

  const a = (id: string, tags: string[]) => ({ id, data: { tags } });
  const all = [
    a('new', ['Competition']),
    a('current', ['Tutorial']),
    a('tut-1', ['Tutorial']),
    a('mid', ['DSC Program']),
    a('tut-2', ['Tutorial', 'Competition']),
    a('old', []),
  ];

  test('Keep reading: same tag first, then newest, never the article itself', () => {
    const ids = keepReading(all[1], all).map((x) => x.id);
    assert.deepEqual(ids, ['tut-1', 'tut-2', 'new']);
  });

  test('Keep reading takes what there is', () => {
    assert.deepEqual(
      keepReading(all[0], all.slice(0, 2), 3).map((x) => x.id),
      ['current'],
    );
    assert.deepEqual(keepReading(all[0], [all[0]]), []);
  });
});

describe('reading', () => {
  test('reading time is at least a minute', () => {
    assert.equal(readingMinutes(''), 1);
    assert.equal(readingMinutes('A few words.'), 1);
  });

  test('reading time rounds up at 200 words a minute', () => {
    assert.equal(readingMinutes('word '.repeat(200)), 1);
    assert.equal(readingMinutes('word '.repeat(201)), 2);
  });

  test('code blocks, images and link targets do not count', () => {
    const code = '```\n' + 'x '.repeat(500) + '\n```';
    const md = `${'word '.repeat(150)}\n\n${code}\n\n![alt text here](a.png) [two words](https://example.com/a/b/c)`;
    assert.equal(readingMinutes(md), 1);
  });

  test('progress runs 0 to 1 through the block, clamped', () => {
    // Block from 1000 to 3000 px, 1000 px viewport: the line sits 350 px down.
    assert.equal(readProgress(0, 1000, 1000, 2000), 0);
    assert.equal(readProgress(650, 1000, 1000, 2000), 0);
    assert.equal(readProgress(650 + 1650 / 2, 1000, 1000, 2000), 0.5);
    assert.equal(readProgress(9999, 1000, 1000, 2000), 1);
  });

  test('a block shorter than the reading line does not divide by zero', () => {
    assert.equal(readProgress(1000, 1000, 1000, 100), 1);
  });
});
