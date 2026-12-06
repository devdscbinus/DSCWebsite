// /assets: staleness, grouping and the search/access filter. Pure logic, unit-tested
// (tests/unit/assets.test.ts); the page and its script both import it.

/**
 * "May be out of date": never checked, or last checked more than 12 calendar months
 * before `now` (checked 2025-03-10 is still fine on 2026-03-10, stale on 2026-03-11).
 */
export function isAssetStale(lastChecked: Date | undefined, now = new Date()): boolean {
  if (!lastChecked) return true;
  const limit = new Date(lastChecked);
  limit.setUTCFullYear(limit.getUTCFullYear() + 1);
  return now.getTime() > limit.getTime();
}

export interface Groupable {
  category: string;
  title: string;
  order: number;
}

/**
 * Groups items by category in the order of `categories` (site.assetCategories), sorted
 * by `order` then title. Categories with no items, or not in the list, are left out.
 */
export function groupAssets<T extends Groupable>(
  items: T[],
  categories: readonly string[],
): { category: string; items: T[] }[] {
  return categories
    .map((category) => ({
      category,
      items: items
        .filter((item) => item.category === category)
        .sort((a, b) => a.order - b.order || a.title.localeCompare(b.title)),
    }))
    .filter((group) => group.items.length > 0);
}

export type AccessFilter = 'all' | 'public' | 'members';

export interface AssetFilters {
  access: AccessFilter;
  query: string;
}

export const NO_ASSET_FILTERS: AssetFilters = { access: 'all', query: '' };

export interface AssetItem {
  access: 'public' | 'members';
  /** Title, description, category and format, joined. */
  text: string;
}

export function matchesAsset(item: AssetItem, filters: AssetFilters): boolean {
  if (filters.access !== 'all' && item.access !== filters.access) return false;
  const query = filters.query.trim().toLowerCase();
  return !query || item.text.toLowerCase().includes(query);
}

export function isAssetFiltered(filters: AssetFilters): boolean {
  return filters.access !== 'all' || filters.query.trim() !== '';
}
