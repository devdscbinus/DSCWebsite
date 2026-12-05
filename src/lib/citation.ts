// Citations for /research/<slug>, built at build time. Plain data in, strings out,
// so it runs in node:test without Astro (tests/unit/citation.test.ts).

export interface CitationInput {
  slug: string;
  title: string;
  type: string;
  /** Display names in author order. */
  authors: string[];
  date: Date;
  venue?: string;
  doi?: string;
  volume?: string;
  issue?: string;
  pages?: string;
}

/**
 * How each publication type names its venue: BibTeX entry and field, and the
 * Google Scholar `citation_*` meta name. One table for both formats.
 */
export function venueKind(type: string) {
  if (type === 'journal-article')
    return { entry: 'article', venue: 'journal', scholarMeta: 'citation_journal_title' };
  if (type === 'conference-paper')
    return { entry: 'inproceedings', venue: 'booktitle', scholarMeta: 'citation_conference_title' };
  return { entry: 'misc', venue: 'howpublished', scholarMeta: 'citation_journal_title' };
}

/** "Ayu Lestari" → "Lestari, A." (last word is the family name). */
function apaName(name: string) {
  const parts = name.trim().split(/\s+/);
  const family = parts.pop()!;
  const initials = parts.map((p) => `${p[0]!.toUpperCase()}.`).join(' ');
  return initials ? `${family}, ${initials}` : family;
}

function apaAuthors(authors: string[]) {
  const names = authors.map(apaName);
  if (names.length <= 1) return names.join('');
  return `${names.slice(0, -1).join(', ')}, & ${names.at(-1)}`;
}

/** "Ayu Lestari" → "Lestari, Ayu"; single names stay as they are. */
function bibtexName(name: string) {
  const parts = name.trim().split(/\s+/);
  const family = parts.pop()!;
  return parts.length ? `${family}, ${parts.join(' ')}` : family;
}

export function toBibtex(c: CitationInput): string {
  const year = c.date.getUTCFullYear();
  const key = `${c.slug.replaceAll('-', '_')}_${year}`;
  const kind = venueKind(c.type);
  const fields: [string, string | undefined][] = [
    ['title', c.title],
    ['author', c.authors.map(bibtexName).join(' and ')],
    [kind.venue, c.venue],
    ['year', String(year)],
    ['volume', c.volume],
    ['number', c.issue],
    ['pages', c.pages?.replace(/\s*[-–]\s*/, '--')],
    ['doi', c.doi],
  ];
  const body = fields
    .filter((f): f is [string, string] => !!f[1])
    .map(([k, v]) => `  ${k} = {${v}}`)
    .join(',\n');
  return `@${kind.entry}{${key},\n${body}\n}`;
}

export function toApa(c: CitationInput): string {
  let source = '';
  if (c.venue) {
    source = c.venue;
    if (c.volume) source += `, ${c.volume}${c.issue ? `(${c.issue})` : ''}`;
    if (c.pages) source += `, ${c.pages}`;
    source += '.';
  }
  return [
    `${apaAuthors(c.authors)} (${c.date.getUTCFullYear()}).`,
    `${c.title}.`,
    source,
    c.doi ? `https://doi.org/${c.doi}` : '',
  ]
    .filter(Boolean)
    .join(' ');
}
