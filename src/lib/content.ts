// Shared content queries. Pages use these instead of filtering drafts themselves.
import { getCollection, getEntry, type CollectionEntry } from 'astro:content';

type WithDrafts = 'events' | 'articles' | 'testimonials' | 'projects' | 'publications';

/** Published entries only: `draft: true` never reaches a page. */
export function getPublished<C extends WithDrafts>(collection: C): Promise<CollectionEntry<C>[]> {
  return getCollection(collection, ({ data }) => !data.draft) as Promise<CollectionEntry<C>[]>;
}

/** The single `site` settings entry. */
export async function getSite() {
  const site = await getEntry('site', 'site');
  if (!site) throw new Error('src/content/site/site.yaml is missing.');
  return site.data;
}

/** Status is derived at build time (a daily rebuild keeps it current). */
export function eventStatus(
  event: CollectionEntry<'events'>,
  now = new Date(),
): 'upcoming' | 'past' {
  const end = event.data.endDate ?? event.data.date;
  return end.getTime() >= now.getTime() ? 'upcoming' : 'past';
}

/** The visible Registration CTA module, if any. */
export function registrationOf(event: CollectionEntry<'events'>) {
  return event.data.modules.find(
    (m): m is Extract<typeof m, { type: 'registration' }> => m.type === 'registration' && !m.hidden,
  );
}

/** Registration is open until its deadline. */
export function isRegistrationOpen(event: CollectionEntry<'events'>, now = new Date()): boolean {
  const registration = registrationOf(event);
  return !!registration && registration.deadline.getTime() >= now.getTime();
}

/** Recruitment events whose deadline hasn't passed (for /join and Home). */
export async function getOpenRecruitment(now = new Date()) {
  const events = await getPublished('events');
  return events.filter((e) => e.data.type === 'recruitment' && isRegistrationOpen(e, now));
}

const YEAR_MS = 365 * 24 * 60 * 60 * 1000;

/** An asset not checked in the last 12 months gets a "may be out of date" label. */
export function isAssetStale(asset: CollectionEntry<'assets'>, now = new Date()): boolean {
  const checked = asset.data.lastChecked;
  return !checked || now.getTime() - checked.getTime() > YEAR_MS;
}
