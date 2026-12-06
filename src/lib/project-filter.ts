// Filtering and picking for the /projects list. Pure: runs in the browser (bundled
// into the page script) and in node:test (tests/unit/project-filter.test.ts).

/** What one project card carries in its data attributes. */
export interface ProjectItem {
  type: string;
  /** Stack tags, lowercased. */
  tags: string[];
}

export interface ProjectFilters {
  type: 'all' | string;
  /** Any of these (OR); empty = no stack filter. */
  stack: string[];
}

export const NO_PROJECT_FILTERS: ProjectFilters = { type: 'all', stack: [] };

/** Type and stack combine with AND; stack tags within their group with OR. */
export function matchesProject(item: ProjectItem, f: ProjectFilters): boolean {
  if (f.type !== 'all' && item.type !== f.type) return false;
  if (f.stack.length && !f.stack.some((t) => item.tags.includes(t))) return false;
  return true;
}

export const isProjectFiltered = (f: ProjectFilters): boolean =>
  f.type !== 'all' || f.stack.length > 0;

/** Projects per type, in first-seen order, for the "Competition 2" filter labels. */
export function typeCounts(items: { type: string }[]): Map<string, number> {
  const counts = new Map<string, number>();
  for (const { type } of items) counts.set(type, (counts.get(type) ?? 0) + 1);
  return counts;
}

/**
 * The Featured project: the newest one with a result. None with fewer than two
 * projects, where a Featured card would only repeat the list. Expects newest first.
 */
export function pickFeatured<T extends { data: { result?: string } }>(
  projects: T[],
): T | undefined {
  if (projects.length < 2) return undefined;
  return projects.find((p) => !!p.data.result?.trim());
}
