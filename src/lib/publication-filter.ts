// Filtering for the /research list. Runs in the browser (bundled into the page
// script) and in node:test (tests/unit/publication-filter.test.ts).

export type Status = 'verified' | 'unreviewed';

/** What one list row carries in its data attributes. */
export interface FilterItem {
  title: string;
  authors: string;
  keywords: string[];
  year: string;
  type: string;
  status: Status;
}

export interface Filters {
  query: string;
  status: 'all' | Status;
  year: 'all' | string;
  type: 'all' | string;
  /** Any of these (OR); empty = no keyword filter. */
  keywords: string[];
}

export const NO_FILTERS: Filters = {
  query: '',
  status: 'all',
  year: 'all',
  type: 'all',
  keywords: [],
};

/** Groups combine with AND; keywords within their group with OR. */
export function matchesFilters(item: FilterItem, f: Filters): boolean {
  if (f.status !== 'all' && item.status !== f.status) return false;
  if (f.year !== 'all' && item.year !== f.year) return false;
  if (f.type !== 'all' && item.type !== f.type) return false;
  if (f.keywords.length && !f.keywords.some((k) => item.keywords.includes(k))) return false;
  const query = f.query.trim().toLowerCase();
  if (query) {
    const haystack = [item.title, item.authors, ...item.keywords].join(' ').toLowerCase();
    if (!haystack.includes(query)) return false;
  }
  return true;
}

export function isFiltered(f: Filters): boolean {
  return (
    f.query.trim() !== '' ||
    f.status !== 'all' ||
    f.year !== 'all' ||
    f.type !== 'all' ||
    f.keywords.length > 0
  );
}

/** Fragment id of a keyword's filter chip: `/research#keyword-nlp` opens the list filtered by it. */
export function keywordId(keyword: string): string {
  const slug = keyword
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
  return `keyword-${slug}`;
}
