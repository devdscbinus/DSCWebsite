// Filtering, picking and reading time for /articles and /articles/<slug>. Pure: runs
// in the browser (bundled into the page script) and in node:test
// (tests/unit/article-filter.test.ts).

/** What one archive row carries in its data attributes. */
export interface ArticleItem {
  title: string;
  summary: string;
  tags: string[];
}

export interface ArticleFilters {
  tag: 'all' | string;
  query: string;
}

export const NO_ARTICLE_FILTERS: ArticleFilters = { tag: 'all', query: '' };

/** Tag and search combine with AND; the search looks in the title and summary. */
export function matchesArticle(item: ArticleItem, f: ArticleFilters): boolean {
  if (f.tag !== 'all' && !item.tags.includes(f.tag)) return false;
  const query = f.query.trim().toLowerCase();
  if (query && !`${item.title} ${item.summary}`.toLowerCase().includes(query)) return false;
  return true;
}

export const isArticleFiltered = (f: ArticleFilters): boolean =>
  f.tag !== 'all' || f.query.trim() !== '';

/** Articles per tag, for the "Competition 2" filter labels. An article counts once per tag. */
export function tagCounts(items: { tags: string[] }[]): Map<string, number> {
  const counts = new Map<string, number>();
  for (const { tags } of items) {
    for (const t of new Set(tags)) counts.set(t, (counts.get(t) ?? 0) + 1);
  }
  return counts;
}

/**
 * The Latest block: the newest article as Featured and the next two beside it. Empty
 * with fewer than two articles, where it would only repeat the archive. Expects newest first.
 */
export function pickLatest<T>(articles: T[]): { featured?: T; runners: T[] } {
  if (articles.length < 2) return { runners: [] };
  return { featured: articles[0], runners: articles.slice(1, 3) };
}

/**
 * "Keep reading": up to `n` other articles, those sharing a tag first, then the rest,
 * each group newest first. Expects `all` newest first.
 */
export function keepReading<T extends { id: string; data: { tags: string[] } }>(
  current: T,
  all: T[],
  n = 3,
): T[] {
  const others = all.filter((a) => a.id !== current.id);
  const shares = (a: T) => a.data.tags.some((t) => current.data.tags.includes(t));
  return [...others.filter(shares), ...others.filter((a) => !shares(a))].slice(0, n);
}

/** Words read per minute for the reading time. */
export const WORDS_PER_MINUTE = 200;

/** Reading time in whole minutes (at least 1) for a Markdown body. Code blocks and markup don't count. */
export function readingMinutes(markdown: string): number {
  const text = markdown
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/!\[[^\]]*\]\([^)]*\)/g, ' ')
    .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/<[^>]+>/g, ' ');
  const words = text.match(/[\p{L}\p{N}][\p{L}\p{N}'’-]*/gu)?.length ?? 0;
  return Math.max(1, Math.ceil(words / WORDS_PER_MINUTE));
}

/** Reading progress (0–1) through a block, counted from when its top passes a line 35% down the viewport. */
export function readProgress(
  scrollY: number,
  viewport: number,
  blockTop: number,
  blockHeight: number,
): number {
  const line = viewport * 0.35;
  const p = (scrollY + line - blockTop) / Math.max(1, blockHeight - line);
  return Math.min(1, Math.max(0, p));
}
