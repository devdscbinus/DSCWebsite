// SEO helpers: absolute URLs, the sitemap, robots.txt, Open Graph images and JSON-LD.
// Pure (no astro: imports) so tests/unit/seo.test.ts can run them under node:test.
// `site` comes from the SITE_URL build variable (astro.config.mjs, docs/ARCHITECTURE.md#seo).

/**
 * Absolute URL for a site path. Page paths get a trailing slash, matching the built
 * `/<page>/index.html` files and Cloudflare's `auto-trailing-slash`; file paths
 * (`/og/x.jpg`, `/sitemap.xml`) are left as they are.
 */
export function absoluteUrl(path: string, site: URL | string): string {
  const url = new URL(path, site);
  const last = url.pathname.split('/').pop() ?? '';
  if (!url.pathname.endsWith('/') && !last.includes('.')) url.pathname += '/';
  return url.href;
}

// ---------------------------------------------------------------------------
// Sitemap
// ---------------------------------------------------------------------------

/** Static pages kept out of the sitemap (`noindex`, docs/PLAN.md#sitemap). */
export const NOINDEX_ROUTES = ['/assets/'];

/**
 * Site paths of the static (non-dynamic) pages, from `import.meta.glob('./**\/*.astro')`
 * keys relative to src/pages: `./index.astro` → `/`, `./team/index.astro` → `/team/`,
 * `./about.astro` → `/about/`. Dynamic routes (`[slug]`) and `_`-prefixed files are skipped.
 */
export function staticRoutes(files: string[], exclude: string[] = NOINDEX_ROUTES): string[] {
  return files
    .filter((f) => f.endsWith('.astro') && !/[[_]/.test(f.replace(/^\.\//, '')))
    .map((f) =>
      `/${f
        .replace(/^\.\//, '')
        .replace(/\.astro$/, '')
        .replace(/(^|\/)index$/, '')}/`.replace(/\/+/g, '/'),
    )
    .filter((path) => !exclude.includes(path))
    .sort();
}

interface Entry {
  id: string;
}

export interface SitemapSources {
  events: Entry[];
  articles: Entry[];
  projects: Entry[];
  publications: Entry[];
  departments: Entry[];
  people: (Entry & { data: { indexable: boolean } })[];
}

/**
 * Every indexable path: static pages plus one per published entry. Profiles only when
 * `indexable` is on (the rest carry `noindex`). Callers pass published entries only.
 */
export function sitemapPaths(statics: string[], s: SitemapSources): string[] {
  const under = (base: string, list: Entry[]) => list.map((e) => `/${base}/${e.id}/`);
  return [
    ...statics,
    ...under('events', s.events),
    ...under('articles', s.articles),
    ...under('projects', s.projects),
    ...under('research', s.publications),
    ...under('team', s.departments),
    ...under(
      'people',
      s.people.filter((p) => p.data.indexable),
    ),
  ];
}

const xmlEscape = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/** A sitemaps.org urlset. No `lastmod`: entry dates are event or publication dates, not edits. */
export function sitemapXml(paths: string[], site: URL | string): string {
  const urls = [...new Set(paths.map((p) => absoluteUrl(p, site)))];
  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...urls.map((u) => `  <url><loc>${xmlEscape(u)}</loc></url>`),
    '</urlset>',
    '',
  ].join('\n');
}

/**
 * Everything may be crawled: `noindex` pages (/assets, private Profiles) must stay
 * crawlable so search engines can see the tag. /admin sends `X-Robots-Tag` (public/_headers).
 */
export function robotsTxt(site: URL | string): string {
  return [
    'User-agent: *',
    'Allow: /',
    '',
    `Sitemap: ${absoluteUrl('/sitemap.xml', site)}`,
    '',
  ].join('\n');
}

// ---------------------------------------------------------------------------
// Open Graph image: ogImage → cover → site default (docs/CONTENT-MODEL.md#og-images)
// ---------------------------------------------------------------------------

export interface OgImage {
  /** Site path (`/og/...` or a built asset path); made absolute by OgMeta. */
  src: string;
  alt: string;
  width: number;
  height: number;
}

export function pickOgImage(candidates: {
  ogImage?: string;
  ogImageAlt?: string;
  cover?: { src: string; alt?: string };
  siteDefault?: string;
  siteDefaultAlt?: string;
}): OgImage | undefined {
  const size = { width: 1200, height: 630 };
  if (candidates.ogImage)
    return { src: candidates.ogImage, alt: candidates.ogImageAlt ?? '', ...size };
  if (candidates.cover)
    return { src: candidates.cover.src, alt: candidates.cover.alt ?? '', ...size };
  if (candidates.siteDefault)
    return { src: candidates.siteDefault, alt: candidates.siteDefaultAlt ?? '', ...size };
  return undefined;
}

// ---------------------------------------------------------------------------
// JSON-LD
// ---------------------------------------------------------------------------

export const ORGANIZATION_NAME = 'Data Science Club BINUS University';

/** schema.org/Organization for every page's head, from the `site` settings. */
export function organizationJsonLd(s: {
  url: string;
  logo?: string;
  email?: string;
  founded?: number;
  socials?: Record<string, string | undefined>;
}): Record<string, unknown> {
  const sameAs = Object.values(s.socials ?? {}).filter((u): u is string => !!u);
  return {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: ORGANIZATION_NAME,
    alternateName: 'DSC BINUS',
    url: s.url,
    ...(s.logo && { logo: s.logo }),
    ...(s.email && { email: s.email }),
    ...(s.founded && { foundingDate: String(s.founded) }),
    ...(sameAs.length && { sameAs }),
    parentOrganization: { '@type': 'CollegeOrUniversity', name: 'BINUS University' },
  };
}

/** JSON for a `<script type="application/ld+json">`, safe against `</script>`. */
export const jsonLdHtml = (ld: unknown) => JSON.stringify(ld).replaceAll('<', '\\u003c');
