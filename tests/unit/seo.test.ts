import assert from 'node:assert/strict';
import { describe, test } from 'node:test';
import {
  absoluteUrl,
  organizationJsonLd,
  robotsTxt,
  sitemapPaths,
  sitemapXml,
  staticRoutes,
} from '../../src/lib/seo.ts';

const site = 'https://dscbinus.example';

describe('absolute URLs', () => {
  test('page paths get a trailing slash, files do not', () => {
    assert.equal(absoluteUrl('/', site), 'https://dscbinus.example/');
    assert.equal(absoluteUrl('/about', site), 'https://dscbinus.example/about/');
    assert.equal(absoluteUrl('/events/x/', site), 'https://dscbinus.example/events/x/');
    assert.equal(absoluteUrl('/og/default.jpg', site), 'https://dscbinus.example/og/default.jpg');
    assert.equal(
      absoluteUrl('/sitemap.xml', new URL(site)),
      'https://dscbinus.example/sitemap.xml',
    );
  });
});

describe('static routes', () => {
  test('maps page files to paths, skips dynamic routes and /assets', () => {
    const files = [
      './index.astro',
      './about.astro',
      './assets.astro',
      './team/index.astro',
      './team/[department].astro',
      './events/[slug].astro',
      './_draft.astro',
      './sitemap.xml.ts',
    ];
    assert.deepEqual(staticRoutes(files), ['/', '/about/', '/team/']);
  });
});

describe('sitemap', () => {
  const sources = {
    events: [{ id: 'e1' }],
    articles: [{ id: 'a1' }],
    projects: [{ id: 'p1' }],
    publications: [{ id: 'r1' }],
    departments: [{ id: 'executive' }],
    people: [
      { id: 'public-person', data: { indexable: true } },
      { id: 'private-person', data: { indexable: false } },
    ],
  };

  test('one path per published entry; Profiles only when indexable', () => {
    const paths = sitemapPaths(['/'], sources);
    assert.deepEqual(paths, [
      '/',
      '/events/e1/',
      '/articles/a1/',
      '/projects/p1/',
      '/research/r1/',
      '/team/executive/',
      '/people/public-person/',
    ]);
    assert.equal(paths.includes('/people/private-person/'), false);
  });

  test('XML lists absolute, unique, escaped URLs', () => {
    const xml = sitemapXml(['/', '/about', '/about/', '/q&a/'], site);
    assert.match(xml, /^<\?xml version="1.0" encoding="UTF-8"\?>/);
    assert.match(xml, /<urlset xmlns="http:\/\/www\.sitemaps\.org\/schemas\/sitemap\/0\.9">/);
    assert.equal(xml.match(/<loc>/g)?.length, 3);
    assert.match(xml, /<loc>https:\/\/dscbinus\.example\/q&amp;a\/<\/loc>/);
  });
});

describe('robots.txt', () => {
  test('allows everything and points at the sitemap', () => {
    const txt = robotsTxt(site);
    assert.match(txt, /^User-agent: \*$/m);
    assert.match(txt, /^Allow: \/$/m);
    assert.doesNotMatch(txt, /Disallow/);
    assert.match(txt, /^Sitemap: https:\/\/dscbinus\.example\/sitemap\.xml$/m);
  });
});

describe('Organization JSON-LD', () => {
  test('filled from site settings; missing fields are left out', () => {
    const ld = organizationJsonLd({
      url: `${site}/`,
      logo: `${site}/logo.png`,
      email: 'club@example.com',
      founded: 2022,
      socials: { instagram: 'https://instagram.com/x', tiktok: undefined },
    });
    assert.equal(ld['@type'], 'Organization');
    assert.equal(ld.url, `${site}/`);
    assert.equal(ld.foundingDate, '2022');
    assert.deepEqual(ld.sameAs, ['https://instagram.com/x']);

    const bare = organizationJsonLd({ url: `${site}/` });
    for (const key of ['logo', 'email', 'foundingDate', 'sameAs']) {
      assert.equal(key in bare, false, key);
    }
  });
});
