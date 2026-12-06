// Pure logic for /about and /join (unit-tested in tests/unit/join.test.ts).

export type TierName = 'Member' | 'Activist' | 'Pengurus';

/** `joinRedirect` on → /join builds as a redirect page to the BINUS registration. */
export function joinRedirectTarget(site: {
  joinUrl: string;
  joinRedirect: boolean;
}): string | null {
  return site.joinRedirect ? site.joinUrl : null;
}

/**
 * Open recruitment grouped by Tier, soonest deadline first. Member has no
 * recruitment (it registers on the BINUS site), so only Activist and Pengurus appear.
 */
export function recruitmentByTier<T extends { tier?: TierName | undefined; deadline: Date }>(
  open: T[],
): Map<TierName, T[]> {
  const byTier = new Map<TierName, T[]>();
  for (const item of [...open].sort((a, b) => a.deadline.getTime() - b.deadline.getTime())) {
    if (!item.tier || item.tier === 'Member') continue;
    byTier.set(item.tier, [...(byTier.get(item.tier) ?? []), item]);
  }
  return byTier;
}

/**
 * Section labels "(01)", "(02)"… for the sections a page shows. Optional sections
 * without content are left out, so the numbering follows what is on the page.
 */
export function sectionNumbers(ids: (string | false)[]): (id: string) => string {
  const shown = ids.filter((id): id is string => !!id);
  return (id) => {
    const i = shown.indexOf(id);
    if (i === -1) throw new Error(`Section "${id}" is not shown on this page.`);
    return `(${String(i + 1).padStart(2, '0')})`;
  };
}
