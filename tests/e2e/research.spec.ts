import { expect, test, type Page } from '@playwright/test';

// /research pilot. Runs against the build with content fixtures (DSC_FIXTURES=1):
// four published sample publications (src/content/publications/_fixtures/).

function collectErrors(page: Page) {
  const errors: string[] = [];
  page.on('console', (msg) => {
    if (msg.type() === 'error') errors.push(msg.text());
  });
  page.on('pageerror', (err) => errors.push(err.message));
  return errors;
}

const noHorizontalScroll = (page: Page) =>
  page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);

test.describe('/research', () => {
  test('loads with one h1, indexable, no console errors or sideways scroll', async ({ page }) => {
    const errors = collectErrors(page);
    const response = await page.goto('/research');
    expect(response?.status()).toBe(200);
    await expect(page).toHaveTitle('Research · DSC BINUS');
    await expect(page.getByRole('heading', { level: 1 })).toHaveCount(1);
    await expect(page.getByRole('heading', { level: 1 })).toHaveAccessibleName(
      'Research by DSC members.',
    );
    await expect(page.locator('meta[name="robots"][content*="noindex"]')).toHaveCount(0);
    // Main nav link (hidden below 640px, as in the mockup; the footer has one too).
    await expect(page.locator('nav[aria-label="Main"] a[href="/research"]')).toHaveAttribute(
      'aria-current',
      'page',
    );
    expect(await noHorizontalScroll(page)).toBeLessThanOrEqual(0);
    expect(errors).toEqual([]);
  });

  test('every publication has a keyboard link in the network, status in words', async ({
    page,
  }) => {
    await page.goto('/research');
    const nodes = page.getByRole('navigation', { name: 'Publications in the network' });
    await expect(nodes.getByRole('link')).toHaveCount(4);
    await expect(
      nodes.getByRole('link', { name: 'Sample Preprint on Image Labels (Preprint, Unreviewed)' }),
    ).toHaveCount(1);
  });

  test('rows show status in words', async ({ page }) => {
    await page.goto('/research');
    const list = page.locator('[data-pub-list]');
    await expect(list.getByRole('listitem')).toHaveCount(4);
    await expect(list.getByText('Unreviewed', { exact: true })).toHaveCount(1);
    await expect(list.getByText('Verified by DSC Research', { exact: true })).toHaveCount(3);
  });

  test('filters combine, announce the count and clear', async ({ page }) => {
    await page.goto('/research');
    const rows = page.locator('[data-pub-list] > li:visible');
    const count = page.locator('[data-count]');

    await page.getByRole('button', { name: 'Unreviewed', exact: true }).click();
    await expect(rows).toHaveCount(1);
    await expect(count).toHaveText('Showing 1 publication');
    await expect(page.getByRole('button', { name: 'Unreviewed', exact: true })).toHaveAttribute(
      'aria-pressed',
      'true',
    );

    await page.getByRole('button', { name: '2025', exact: true }).click();
    await expect(rows).toHaveCount(0);
    await expect(page.getByText('No publications match yet')).toBeVisible();

    await page.getByRole('button', { name: 'Clear filters' }).click();
    await expect(rows).toHaveCount(4);
    await expect(count).toHaveText('Showing 4 publications');
    await expect(page.getByRole('button', { name: 'Clear filters' })).toBeHidden();
  });

  test('search matches title, author or keyword', async ({ page }) => {
    await page.goto('/research');
    const rows = page.locator('[data-pub-list] > li:visible');
    await page.getByLabel('Search').fill('tabular');
    await expect(rows).toHaveCount(1);
    await page.getByLabel('Search').fill('sample alumnus');
    await expect(rows).toHaveCount(2);
  });

  test('#keyword-<slug> preselects a keyword (OR within keywords)', async ({ page }) => {
    await page.goto('/research#keyword-nlp');
    await expect(page.locator('[data-pub-list] > li:visible')).toHaveCount(2);
    await expect(page.getByRole('button', { name: 'NLP', exact: true })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
  });

  test('filter chips work from the keyboard', async ({ page, isMobile }) => {
    test.skip(isMobile, 'Keyboard navigation is a desktop check');
    await page.goto('/research');
    const verified = page.getByRole('button', { name: 'Verified', exact: true });
    await verified.focus();
    await page.keyboard.press('Enter');
    await expect(verified).toHaveAttribute('aria-pressed', 'true');
    await expect(page.locator('[data-pub-list] > li:visible')).toHaveCount(3);
  });

  test('reduced motion shows everything at once, without the custom cursor', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/research');
    await expect(page.locator('html')).toHaveClass(/\bstatic\b/);
    await expect(page.locator('html')).not.toHaveClass(/has-cursor/);
    const opacity = await page
      .locator('h1 .ch')
      .first()
      .evaluate((el) => getComputedStyle(el).opacity);
    expect(opacity).toBe('1');
    await expect(page.locator('[data-publish-fill]')).toHaveCSS('opacity', '1');
    // Reduced motion stops movement, not the shell: the header still floats.
    await expect(page.locator('[data-site-header]')).toHaveCSS('position', 'fixed');
  });
});

test.describe('/research/<slug>', () => {
  const url = '/research/sample-journal-article';

  test('loads with Scholar meta and ScholarlyArticle JSON-LD', async ({ page }) => {
    const errors = collectErrors(page);
    const response = await page.goto(url);
    expect(response?.status()).toBe(200);
    await expect(page.getByRole('heading', { level: 1 })).toHaveAccessibleName(
      'Sample Journal Article on Graph Models',
    );
    await expect(page.locator('meta[name="citation_title"]')).toHaveAttribute(
      'content',
      'Sample Journal Article on Graph Models',
    );
    await expect(page.locator('meta[name="citation_author"]')).toHaveCount(2);
    await expect(page.locator('meta[name="citation_doi"]')).toHaveAttribute(
      'content',
      '10.5555/sample-journal',
    );
    // Organization JSON-LD is on every page; pick the ScholarlyArticle block.
    const blocks = await page.locator('script[type="application/ld+json"]').allTextContents();
    const jsonLd = blocks.map((b) => JSON.parse(b)).find((b) => b['@type'] === 'ScholarlyArticle');
    expect(jsonLd).toBeDefined();
    expect(jsonLd.author).toHaveLength(2);
    expect(await noHorizontalScroll(page)).toBeLessThanOrEqual(0);
    expect(errors).toEqual([]);
  });

  test('shows verification in words and links back to How we verify', async ({ page }) => {
    await page.goto(url);
    await expect(page.getByRole('heading', { name: 'Checked work' })).toBeVisible();
    await expect(page.getByText(/Checked by: External peer review, 1 April 2026\./)).toBeVisible();
    await expect(
      page
        .getByRole('complementary', { name: 'Paper details' })
        .getByText('Verified by DSC Research'),
    ).toBeVisible();
    await expect(page.getByRole('link', { name: 'How we verify' })).toHaveAttribute(
      'href',
      '/research#how-we-verify',
    );
  });

  test('unreviewed entry says so', async ({ page }) => {
    await page.goto('/research/sample-preprint');
    await expect(page.getByRole('heading', { name: 'Not reviewed yet' })).toBeVisible();
  });

  test('Cite box switches format and copies', async ({ page, context, browserName }) => {
    test.skip(browserName !== 'chromium', 'Clipboard permissions are Chromium-only');
    await context.grantPermissions(['clipboard-read', 'clipboard-write']);
    await page.goto(url);
    const bibtex = page.getByRole('button', { name: 'BibTeX' });
    await bibtex.click();
    await expect(bibtex).toHaveAttribute('aria-pressed', 'true');
    await expect(page.locator('[data-citation="bibtex"]')).toContainText(
      '@article{sample_journal_article_2026,',
    );
    await page.getByRole('button', { name: 'Copy citation' }).click();
    await expect(page.locator('[data-copy]')).toHaveText('Copied ✓');
    await expect(page.locator('[data-copy-status]')).toHaveText('BibTeX copied');
    const copied = await page.evaluate(() => navigator.clipboard.readText());
    expect(copied).toContain('doi = {10.5555/sample-journal}');
  });

  test('related rows share a keyword', async ({ page }) => {
    await page.goto(url);
    const related = page.locator('section', {
      has: page.getByRole('heading', { name: 'Related work' }),
    });
    await expect(
      related.getByRole('link', { name: /Sample Research Article on Club Data/ }),
    ).toHaveCount(1);
    await expect(related.getByRole('link', { name: /Sample Conference Paper/ })).toHaveCount(1);
    await expect(related.getByRole('link', { name: /Sample Preprint/ })).toHaveCount(0);
  });

  test('a keyword chip opens the list filtered by it', async ({ page }) => {
    await page.goto(url);
    await expect(page.getByRole('link', { name: 'NLP' })).toHaveAttribute(
      'href',
      '/research#keyword-nlp',
    );
  });
});
