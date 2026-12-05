import assert from 'node:assert/strict';
import { describe, test } from 'node:test';
import { toApa, toBibtex, type CitationInput } from '../../src/lib/citation.ts';

const journal: CitationInput = {
  slug: 'graph-models-for-campus-data',
  title: 'Graph models for campus data',
  type: 'journal-article',
  authors: ['Ayu Lestari', 'Budi Santoso'],
  date: new Date('2026-03-01T00:00:00Z'),
  venue: 'Journal of Student Data Science',
  doi: '10.5555/abc.123',
  volume: '4',
  issue: '2',
  pages: '10-20',
};

describe('APA citation', () => {
  test('journal article with two authors, volume, issue, pages and DOI', () => {
    assert.equal(
      toApa(journal),
      'Lestari, A., & Santoso, B. (2026). Graph models for campus data. Journal of Student Data Science, 4(2), 10-20. https://doi.org/10.5555/abc.123',
    );
  });

  test('three authors, one with a single name, no venue or DOI', () => {
    assert.equal(
      toApa({
        slug: 'x',
        title: 'Notes on tabular models',
        type: 'preprint',
        authors: ['Ayu Lestari', 'Soekarno', 'Rina Dewi Putri'],
        date: new Date('2025-07-10T00:00:00Z'),
      }),
      'Lestari, A., Soekarno, & Putri, R. D. (2025). Notes on tabular models.',
    );
  });
});

describe('BibTeX citation', () => {
  test('journal article becomes @article with every known field', () => {
    assert.equal(
      toBibtex(journal),
      [
        '@article{graph_models_for_campus_data_2026,',
        '  title = {Graph models for campus data},',
        '  author = {Lestari, Ayu and Santoso, Budi},',
        '  journal = {Journal of Student Data Science},',
        '  year = {2026},',
        '  volume = {4},',
        '  number = {2},',
        '  pages = {10--20},',
        '  doi = {10.5555/abc.123}',
        '}',
      ].join('\n'),
    );
  });

  test('conference paper uses @inproceedings and booktitle; other types are @misc', () => {
    const paper = toBibtex({ ...journal, type: 'conference-paper', volume: undefined });
    assert.match(paper, /^@inproceedings\{/);
    assert.match(paper, /\n {2}booktitle = \{Journal of Student Data Science\},\n/);
    assert.doesNotMatch(paper, /volume/);

    const preprint = toBibtex({ ...journal, type: 'preprint' });
    assert.match(preprint, /^@misc\{/);
    assert.match(preprint, /\n {2}howpublished = \{Journal of Student Data Science\},\n/);
  });
});
