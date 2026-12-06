import { expect, test, type Page } from '@playwright/test';

// /articles and article pages. Runs against the build with content fixtures
// (DSC_FIXTURES=1): four published sample articles and one draft
// (src/content/articles/_fixtures/).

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

test.describe('/articles', () => {
  test('loads with one h1, indexable, in the footer, no errors or sideways scroll', async ({
    page,
  }) => {
    const errors = collectErrors(page);
    const response = await page.goto('/articles');
    expect(response?.status()).toBe(200);
    await expect(page).toHaveTitle('Articles · DSC BINUS');
    await expect(page.getByRole('heading', { level: 1 })).toHaveCount(1);
    await expect(page.getByRole('heading', { level: 1 })).toHaveAccessibleName(
      'Stories from the club.',
    );
    await expect(page.locator('meta[name="robots"][content*="noindex"]')).toHaveCount(0);
    await expect(page.locator('footer a[href="/articles"]')).toHaveCount(1);
    expect(await noHorizontalScroll(page)).toBeLessThanOrEqual(0);
    expect(errors).toEqual([]);
  });

  test('Latest shows the newest as Featured and the next two; the archive lists all', async ({
    page,
  }) => {
    await page.goto('/articles');
    const latest = page.getByRole('region', { name: 'Just published.' });
    await expect(latest.locator('.af').getByRole('heading', { level: 3 })).toHaveText(
      'Sample Workshop Recap',
    );
    await expect(latest.getByRole('list', { name: 'Also new' }).getByRole('heading')).toHaveText([
      'Sample Competition Story',
      'Sample Program Night',
    ]);
    await expect(page.locator('[data-article-list] > li')).toHaveCount(4);
    await expect(page.getByText('Sample Draft Article')).toHaveCount(0);
  });

  test('tag chips and search combine, announce the count and clear', async ({ page }) => {
    await page.goto('/articles');
    const rows = page.locator('[data-article-list] > li:visible');
    const count = page.locator('[data-count]');
    const clear = page.getByRole('button', { name: 'Clear filters' });

    // Tags with no articles get no chip.
    await expect(page.getByRole('button', { name: /^Tutorial/ })).toHaveCount(0);

    await page.getByRole('button', { name: 'Education Program 3' }).click();
    await expect(rows).toHaveCount(3);
    await expect(count).toHaveText('Showing 3 articles');

    await page.getByLabel('Search').fill('company');
    await expect(rows).toHaveCount(1);
    await expect(count).toHaveText('Showing 1 article');

    await page.getByRole('button', { name: 'Competition 1' }).click();
    await expect(rows).toHaveCount(0);
    await expect(page.getByText('No articles match yet')).toBeVisible();

    await clear.click();
    await expect(rows).toHaveCount(4);
    await expect(clear).toBeHidden();
    await expect(page.getByLabel('Search')).toHaveValue('');
    await expect(page.getByRole('button', { name: 'All 4' })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
  });

  test('a row opens its article from the keyboard', async ({ page, isMobile }) => {
    test.skip(isMobile, 'Keyboard navigation is a desktop check');
    await page.goto('/articles');
    await page.locator('[data-article-list] a[href="/articles/sample-older-article"]').focus();
    await page.keyboard.press('Enter');
    await expect(page).toHaveURL(/\/articles\/sample-older-article\/?$/);
  });
});

test.describe('/articles/<slug>', () => {
  test('facts, contents, share links, author, related event, Keep reading', async ({ page }) => {
    const errors = collectErrors(page);
    await page.goto('/articles/sample-article');
    await expect(page).toHaveTitle('Sample Workshop Recap · DSC BINUS');
    await expect(page.getByRole('heading', { level: 1 })).toHaveAccessibleName(
      'Sample Workshop Recap',
    );
    await expect(page.locator('.facts')).toContainText('27 May 2026');
    await expect(page.locator('.facts')).toContainText('Sample Person');
    await expect(page.locator('.facts')).toContainText('1 min read');

    const toc = page.getByRole('navigation', { name: 'On this page' });
    await expect(toc.getByRole('link')).toHaveText(['What we covered', 'Hands-on', 'What’s next']);
    await expect(toc.getByRole('link').first()).toHaveAttribute('href', '#what-we-covered');

    for (const name of [/LinkedIn/, /WhatsApp/]) {
      const link = page
        .getByRole('complementary', { name: 'Article tools' })
        .getByRole('link', { name });
      await expect(link).toHaveAttribute('target', '_blank');
      await expect(link).toHaveAttribute('rel', 'noopener noreferrer');
      await expect(link).toHaveAttribute('href', /sample-article/);
    }

    await expect(page.getByText('Written by')).toBeVisible();
    await expect(page.getByText('PIC Sample')).toBeVisible();
    await expect(
      page.getByRole('link', { name: 'Sample Workshop With a Closed Deadline' }),
    ).toHaveAttribute('href', '/events/sample-workshop-closed');

    const more = page.getByRole('region', { name: 'Keep reading' });
    // Same tag (Education Program) first, newest first.
    await expect(more.getByRole('heading', { level: 3 })).toHaveText([
      'Sample Program Night',
      'Sample Company Visit',
      'Sample Competition Story',
    ]);
    expect(errors).toEqual([]);
  });

  test('the reading progress rail fills as you read', async ({ page }) => {
    await page.goto('/articles/sample-article');
    const fill = page.locator('[data-read-progress]');
    const scale = () =>
      fill.evaluate((el) => new DOMMatrixReadOnly(getComputedStyle(el).transform).d);
    expect(await scale()).toBeLessThan(0.05);
    await page.evaluate(() => scrollTo(0, document.documentElement.scrollHeight));
    await expect.poll(scale).toBeGreaterThan(0.95);
  });

  test('Copy link confirms', async ({ page, browserName, context }) => {
    test.skip(browserName !== 'chromium', 'Clipboard permissions are a Chromium check');
    await context.grantPermissions(['clipboard-read', 'clipboard-write']);
    await page.goto('/articles/sample-article');
    await page.getByRole('button', { name: 'Copy link' }).click();
    await expect(page.getByRole('button', { name: /Link copied/ })).toBeVisible();
    await expect(page.locator('[data-copy-status]')).toHaveText('Link copied to clipboard');
  });

  test('an article without headings or event leaves those parts out', async ({ page }) => {
    await page.goto('/articles/sample-competition-article');
    await expect(page.getByRole('navigation', { name: 'On this page' })).toHaveCount(0);
    await expect(page.getByText('Related event')).toHaveCount(0);
    await expect(page.getByText('Sample Alumnus').first()).toBeVisible();
  });

  test('the draft article has no page', async ({ page }) => {
    const response = await page.goto('/articles/sample-draft-article');
    expect(response?.status()).toBe(404);
  });

  test('no sideways scroll on a phone', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto('/articles/sample-article');
    expect(await noHorizontalScroll(page)).toBeLessThanOrEqual(0);
  });
});

test.describe('/articles/<slug> with reduced motion', () => {
  test.use({ reducedMotion: 'reduce' });

  test('everything shows at once; the rail still follows the scroll', async ({ page }) => {
    await page.goto('/articles/sample-article');
    await expect(page.locator('html')).toHaveClass(/static/);
    await expect(page.locator('h1 .ch').first()).toHaveCSS('opacity', '1');
    await page.evaluate(() => scrollTo(0, document.documentElement.scrollHeight));
    await expect
      .poll(() =>
        page
          .locator('[data-read-progress]')
          .evaluate((el) => new DOMMatrixReadOnly(getComputedStyle(el).transform).d),
      )
      .toBe(1);
  });
});
