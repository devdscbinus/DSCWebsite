import { expect, test, type Page } from '@playwright/test';

// /projects and case studies. Runs against the build with content fixtures
// (DSC_FIXTURES=1): three published sample projects and one draft
// (src/content/projects/_fixtures/).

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

test.describe('/projects', () => {
  test('loads with one h1, indexable, no console errors or sideways scroll', async ({ page }) => {
    const errors = collectErrors(page);
    const response = await page.goto('/projects');
    expect(response?.status()).toBe(200);
    await expect(page).toHaveTitle('Projects · DSC BINUS');
    await expect(page.getByRole('heading', { level: 1 })).toHaveCount(1);
    await expect(page.getByRole('heading', { level: 1 })).toHaveAccessibleName('What we build.');
    await expect(page.locator('meta[name="robots"][content*="noindex"]')).toHaveCount(0);
    await expect(page.locator('nav[aria-label="Main"] a[href="/projects"]')).toHaveAttribute(
      'aria-current',
      'page',
    );
    expect(await noHorizontalScroll(page)).toBeLessThanOrEqual(0);
    expect(errors).toEqual([]);
  });

  test('lists published projects only, newest with a result is featured', async ({ page }) => {
    await page.goto('/projects');
    const list = page.locator('[data-project-list]');
    await expect(list.locator('> li')).toHaveCount(3);
    await expect(page.getByText('Sample Draft Project')).toHaveCount(0);
    await expect(
      page.getByRole('region', { name: 'Featured project.' }).getByRole('heading', { level: 3 }),
    ).toHaveText('Sample Project');
  });

  test('type and stack filters combine, announce the count and clear', async ({ page }) => {
    await page.goto('/projects');
    const cards = page.locator('[data-project-list] > li:visible');
    const count = page.locator('[data-count]');
    const clear = page.getByRole('button', { name: 'Clear filters' });

    await page.getByRole('button', { name: 'Python', exact: true }).click();
    await expect(cards).toHaveCount(2);
    await expect(count).toHaveText('Showing 2 projects');

    await page.getByRole('button', { name: 'Research 1' }).click();
    await expect(cards).toHaveCount(1);
    await expect(count).toHaveText('Showing 1 project');

    await page.getByRole('button', { name: 'Personal 1' }).click();
    await expect(cards).toHaveCount(0);
    await expect(page.getByText('No projects match yet')).toBeVisible();

    await clear.click();
    await expect(cards).toHaveCount(3);
    await expect(clear).toBeHidden();
    await expect(page.getByRole('button', { name: 'All 3' })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
  });

  test('a card opens its case study from the keyboard', async ({ page, isMobile }) => {
    test.skip(isMobile, 'Keyboard navigation is a desktop check');
    await page.goto('/projects');
    const card = page.locator('[data-project-list] a[href="/projects/sample-personal-project"]');
    await card.focus();
    await page.keyboard.press('Enter');
    await expect(page).toHaveURL(/\/projects\/sample-personal-project\/?$/);
  });

  test('one column and no sideways scroll on a phone', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto('/projects');
    const columns = await page
      .locator('[data-project-list]')
      .evaluate((el) => getComputedStyle(el).gridTemplateColumns.split(' ').length);
    expect(columns).toBe(1);
    expect(await noHorizontalScroll(page)).toBeLessThanOrEqual(0);
  });
});

test.describe('/projects with reduced motion', () => {
  test.use({ reducedMotion: 'reduce' });

  test('everything shows at once, covers uncovered', async ({ page }) => {
    await page.goto('/projects');
    await expect(page.locator('html')).toHaveClass(/static/);
    const cover = page.locator('[data-project-list] [data-reveal="photo"] > *').first();
    await expect(cover).toHaveCSS('transform', 'none');
    await expect(page.locator('h1 .ch').first()).toHaveCSS('opacity', '1');
  });
});

test.describe('/projects/<slug>', () => {
  test('case study: numbered sections, contents, scan lines, links', async ({ page }) => {
    const errors = collectErrors(page);
    await page.goto('/projects/sample-project');
    await expect(page).toHaveTitle('Sample Project · DSC BINUS');
    await expect(page.getByRole('heading', { level: 1 })).toHaveAccessibleName('Sample Project');

    const study = page.locator('[data-case-study]');
    await expect(study.locator('h2')).toHaveText([
      'The problem',
      'The data',
      'Our approach',
      'The result',
    ]);
    // A scan line between sections: before every heading but the first.
    await expect(study.locator('.scan')).toHaveCount(3);

    const toc = page.getByRole('navigation', { name: 'Case study' });
    await expect(toc.getByRole('link')).toHaveCount(4);
    await expect(toc.getByRole('link').first()).toHaveAttribute('href', '#the-problem');

    for (const name of [/Open the demo/, /View the code/]) {
      const link = page.getByRole('link', { name }).first();
      await expect(link).toHaveAttribute('target', '_blank');
      await expect(link).toHaveAttribute('rel', 'noopener noreferrer');
    }

    await expect(page.getByRole('heading', { name: 'Built by' })).toBeVisible();
    await expect(page.getByText('Sample Alumnus')).toBeVisible();
    // The research article that names this project links back.
    await expect(
      page.locator('a[href="/research/sample-research-article"]').first(),
    ).toBeAttached();
    expect(errors).toEqual([]);
  });

  test('a project without links or members leaves those parts out', async ({ page }) => {
    await page.goto('/projects/sample-research-project');
    await expect(page.getByRole('link', { name: /Open the demo|View the code/ })).toHaveCount(0);
    await expect(page.getByText('Try it')).toHaveCount(0);
    await expect(page.locator('.team')).toHaveCount(0);
  });

  test('a research entry links its related project', async ({ page }) => {
    await page.goto('/research/sample-research-article');
    await page.locator('a[href="/projects/sample-project"]').first().click();
    await expect(page).toHaveURL(/\/projects\/sample-project\/?$/);
  });

  test('the draft project has no page', async ({ page }) => {
    const response = await page.goto('/projects/sample-draft-project');
    expect(response?.status()).toBe(404);
  });
});
