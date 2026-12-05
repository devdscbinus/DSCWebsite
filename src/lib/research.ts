// Queries and labels for /research and /research/<slug>.
import { getEntry, type CollectionEntry } from 'astro:content';
import { getPublished } from './content';
import type { CitationInput } from './citation';
import type { Status } from './publication-filter';

export type Publication = CollectionEntry<'publications'>;

export const TYPE_LABELS: Record<Publication['data']['type'], string> = {
  'journal-article': 'Journal article',
  'conference-paper': 'Conference paper',
  preprint: 'Preprint',
  'research-article': 'Research article',
  'thesis-summary': 'Thesis summary',
};

export const VERIFIED_BY_LABELS: Record<
  NonNullable<Publication['data']['verification']['verifiedBy']>,
  string
> = {
  'dsc-research': 'DSC Research board',
  'lecturer-advisor': 'Lecturer advisor',
  'external-peer-review': 'External peer review',
};

export const LICENSE_LABELS: Record<Publication['data']['license'], string> = {
  'CC-BY-4.0': 'CC BY 4.0',
  'CC-BY-NC-4.0': 'CC BY-NC 4.0',
  'all-rights-reserved': 'All rights reserved',
};

export const LICENSE_URLS: Partial<Record<Publication['data']['license'], string>> = {
  'CC-BY-4.0': 'https://creativecommons.org/licenses/by/4.0/',
  'CC-BY-NC-4.0': 'https://creativecommons.org/licenses/by-nc/4.0/',
};

/** Verified or Unreviewed: the one place that reads the flag. */
export const statusOf = (pub: Publication): Status =>
  pub.data.verification.verified ? 'verified' : 'unreviewed';

export const STATUS_LABELS: Record<Status, string> = {
  verified: 'Verified by DSC Research',
  unreviewed: 'Unreviewed',
};

/** "Checked by: External peer review, 1 April 2026." for Verified entries. */
export function checkedByLine(pub: Publication): string | undefined {
  const { verified, verifiedBy, verifiedDate } = pub.data.verification;
  if (!verified || !verifiedBy || !verifiedDate) return undefined;
  return `Checked by: ${VERIFIED_BY_LABELS[verifiedBy]}, ${formatDate(verifiedDate)}.`;
}

/** Published publications, newest first. */
export async function getPublications(): Promise<Publication[]> {
  const all = await getPublished('publications');
  return all.sort((a, b) => b.data.date.getTime() - a.data.date.getTime());
}

/** The pinned one (`featured`), newest if several. */
export function featuredOf(pubs: Publication[]): Publication | undefined {
  return pubs.find((p) => p.data.featured);
}

export interface Author {
  name: string;
  affiliation?: string;
  /** Profile slug when the author is in `people`. */
  person?: string;
}

/** Authors in order, with Profile names resolved. */
export async function authorsOf(pub: Publication): Promise<Author[]> {
  return Promise.all(
    pub.data.authors.map(async (a) => {
      if (!a.person) return { name: a.name!, affiliation: a.affiliation };
      const person = await getEntry('people', a.person.id);
      return { name: person?.data.name ?? a.person.id, person: a.person.id };
    }),
  );
}

export const formatDate = (date: Date) =>
  date.toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  });

export function citationOf(pub: Publication, authors: Author[]): CitationInput {
  const d = pub.data;
  return {
    slug: pub.id,
    title: d.title,
    type: d.type,
    authors: authors.map((a) => a.name),
    date: d.date,
    venue: d.venue,
    doi: d.doi,
    volume: d.officialDetails?.volume,
    issue: d.officialDetails?.issue,
    pages: d.officialDetails?.pages,
  };
}

/** Up to `limit` other publications sharing the most keywords. */
export function relatedTo(pub: Publication, pubs: Publication[], limit = 3): Publication[] {
  const mine = new Set(pub.data.keywords.map((k) => k.toLowerCase()));
  return pubs
    .filter((p) => p.id !== pub.id)
    .map((p) => ({ p, shared: p.data.keywords.filter((k) => mine.has(k.toLowerCase())).length }))
    .filter(({ shared }) => shared > 0)
    .sort((a, b) => b.shared - a.shared || b.p.data.date.getTime() - a.p.data.date.getTime())
    .slice(0, limit)
    .map(({ p }) => p);
}

/** Where "How we verify" and the Verified badge point. */
export function verifyHelpHref(site: { researchVerifyHelp?: string }): string {
  const help = site.researchVerifyHelp?.trim();
  return help && /^(https?:\/\/|\/)/.test(help) ? help : '/research#how-we-verify';
}
