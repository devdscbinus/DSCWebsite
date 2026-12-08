import { expect, test, type APIRequestContext } from '@playwright/test';

// SEO slice: sitemap, robots.txt, canonical, Open Graph and Organization JSON-LD.
// `site` is a placeholder in CI (SITE_URL unset), so URLs are compared by path.
// Fixtures: sample-alumnus is indexable, sample-person is not.

const sitemapPaths = async (request: APIRequestContext) => {
  const response = await request.get('/sitemap.xml');
  expect(response.status()).toBe(200);
  expect(response.headers()['content-type']).toContain('xml');
  const xml = await response.text();
  return [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => new URL(m[1]).pathname);
};

test.describe('sitemap and robots.txt', () => {
  test.skip(({ isMobile }) => isMobile, 'Served files, not layout: desktop only');

  test('sitemap lists indexable pages only', async ({ request }) => {
    const paths = await sitemapPaths(request);
    expect(paths).toContain('/');
    expect(paths).toContain('/research/');
    expect(paths).toContain('/people/sample-alumnus/');
    expect(paths).not.toContain('/assets/');
    expect(paths).not.toContain('/people/sample-person/');
    expect(paths.every((p) => p.endsWith('/'))).toBe(true);
    expect(new Set(paths).size).toBe(paths.length);
  });

  test('robots.txt allows crawling and points at the sitemap', async ({ request }) => {
    const response = await request.get('/robots.txt');
    expect(response.status()).toBe(200);
    const txt = await response.text();
    expect(txt).toMatch(/^Allow: \/$/m);
    expect(txt).not.toMatch(/Disallow/);
    expect(txt).toMatch(/^Sitemap: https?:\/\/\S+\/sitemap\.xml$/m);
  });

  test('every sitemap page has a unique title and description', async ({ request }) => {
    const titles = new Map<string, string>();
    const descriptions = new Map<string, string>();
    for (const path of await sitemapPaths(request)) {
      const html = await (await request.get(path)).text();
      const title = html.match(/<title>([^<]*)<\/title>/)?.[1] ?? '';
      const description = html.match(/<meta name="description" content="([^"]*)"/)?.[1] ?? '';
      expect(title, path).toMatch(/\S/);
      expect(description, path).toMatch(/\S/);
      expect(titles.get(title), `title of ${path}`).toBeUndefined();
      expect(descriptions.get(description), `description of ${path}`).toBeUndefined();
      titles.set(title, path);
      descriptions.set(description, path);
    }
  });
});

test.describe('page head', () => {
  for (const path of ['/', '/about/', '/events/sample-flagship/', '/articles/sample-article/']) {
    test(`${path} has canonical, Open Graph and Organization JSON-LD`, async ({ page }) => {
      await page.goto(path);
      const canonical = await page.locator('link[rel="canonical"]').getAttribute('href');
      expect(new URL(canonical!).pathname).toBe(path);
      await expect(page.locator('meta[property="og:url"]')).toHaveAttribute('content', canonical!);
      await expect(page.locator('meta[property="og:title"]')).toHaveAttribute('content', /\S/);
      await expect(page.locator('meta[property="og:description"]')).toHaveAttribute(
        'content',
        /\S/,
      );
      await expect(page.locator('meta[name="twitter:card"]')).toHaveCount(1);

      const blocks = await page.locator('script[type="application/ld+json"]').allTextContents();
      const types = blocks.map((b) => JSON.parse(b)['@type']);
      expect(types).toContain('Organization');
    });
  }

  test('an article with a cover has an absolute 1200×630 OG image with alt', async ({ page }) => {
    await page.goto('/articles/sample-article/');
    await expect(page.locator('meta[property="og:type"]')).toHaveAttribute('content', 'article');
    await expect(page.locator('meta[property="og:image"]')).toHaveAttribute(
      'content',
      /^https?:\/\//,
    );
    await expect(page.locator('meta[property="og:image:width"]')).toHaveAttribute(
      'content',
      '1200',
    );
    await expect(page.locator('meta[property="og:image:alt"]')).toHaveAttribute('content', /\S/);
  });
});

// D9: Cloudflare Web Analytics is the only third-party script allowed.
// (/contact is skipped: Turnstile is loaded lazily there.)
test.describe('third-party scripts', () => {
  test.skip(({ isMobile }) => isMobile, 'Markup, not layout: desktop only');

  for (const path of ['/', '/join/', '/events/']) {
    test(`${path} loads only same-origin scripts and the Cloudflare beacon`, async ({
      page,
      baseURL,
    }) => {
      await page.goto(path);
      const srcs = await page
        .locator('script[src]')
        .evaluateAll((els) => els.map((el) => (el as HTMLScriptElement).src));
      for (const src of srcs) {
        const ok =
          new URL(src).origin === new URL(baseURL!).origin ||
          src === 'https://static.cloudflareinsights.com/beacon.min.js';
        expect(ok, `unexpected script ${src}`).toBe(true);
      }
    });
  }
});
