import { expect, test, type Page } from '@playwright/test';

// /about and /join. Runs against the build with content fixtures (DSC_FIXTURES=1):
// one open Activist recruitment and one published sample testimonial. The real
// `site` settings have no values, partners, join steps or FAQ yet, so those
// sections are left out.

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

const BINUS = /^https:\/\/student-activity\.binus\.ac\.id\//;

test.describe('/about', () => {
  test('loads with one h1, indexable, no console errors or sideways scroll', async ({ page }) => {
    const errors = collectErrors(page);
    const response = await page.goto('/about');
    expect(response?.status()).toBe(200);
    await expect(page).toHaveTitle('About · DSC BINUS');
    await expect(page.getByRole('heading', { level: 1 })).toHaveCount(1);
    await expect(page.locator('meta[name="robots"][content*="noindex"]')).toHaveCount(0);
    await expect(page.locator('nav[aria-label="Main"] a[href="/about"]')).toHaveAttribute(
      'aria-current',
      'page',
    );
    expect(await noHorizontalScroll(page)).toBeLessThanOrEqual(0);
    expect(errors).toEqual([]);
  });

  test('shows the current vision and five numbered missions', async ({ page }) => {
    await page.goto('/about');
    await expect(page.locator('#vision')).toContainText(
      'Become a leading student organization on the data science field',
    );
    await expect(page.locator('#mission ol > li')).toHaveCount(5);
    await expect(page.locator('#campuses li')).toHaveCount(2);
  });

  test('leaves out values and partners while there are none', async ({ page }) => {
    await page.goto('/about');
    await expect(page.locator('#values')).toHaveCount(0);
    await expect(page.locator('#partners')).toHaveCount(0);
    await expect(page.locator('#join .dsc-label')).toHaveText('(06) Join');
    await expect(page.locator('#join').getByRole('link', { name: 'How to join' })).toHaveAttribute(
      'href',
      '/join',
    );
  });
});

test.describe('/join', () => {
  test('loads with one h1, indexable, no console errors or sideways scroll', async ({ page }) => {
    const errors = collectErrors(page);
    const response = await page.goto('/join');
    expect(response?.status()).toBe(200);
    await expect(page).toHaveTitle('Join · DSC BINUS');
    await expect(page.getByRole('heading', { level: 1 })).toHaveCount(1);
    await expect(page.locator('meta[name="robots"][content*="noindex"]')).toHaveCount(0);
    await expect(page.locator('header a[href="/join"]')).toHaveAttribute('aria-current', 'page');
    expect(await noHorizontalScroll(page)).toBeLessThanOrEqual(0);
    expect(errors).toEqual([]);
  });

  test('register buttons open the BINUS site in a new tab', async ({ page }) => {
    await page.goto('/join');
    const links = page.getByRole('link', { name: /Register on BINUS|Go to the BINUS site/ });
    expect(await links.count()).toBeGreaterThanOrEqual(3);
    for (const link of await links.all()) {
      await expect(link).toHaveAttribute('href', BINUS);
      await expect(link).toHaveAttribute('target', '_blank');
      await expect(link).toHaveAttribute('rel', 'noopener noreferrer');
    }
  });

  test('shows three tiers with open recruitment by tier', async ({ page }) => {
    await page.goto('/join');
    const tiers = page.locator('#tiers ol > li');
    await expect(tiers).toHaveCount(3);
    await expect(tiers.nth(0).getByRole('heading', { level: 3 })).toHaveText('Member');
    const activist = tiers.nth(1);
    await expect(activist).toContainText('Sample Activist Recruitment');
    await expect(activist.getByRole('link', { name: /Apply/ })).toHaveAttribute(
      'href',
      'https://forms.gle/sample-recruitment',
    );
    await expect(tiers.nth(2)).toContainText('No open recruitment right now.');
  });

  test('shows eight benefits and published testimonials only', async ({ page }) => {
    await page.goto('/join');
    await expect(page.locator('#why ol > li')).toHaveCount(8);
    await expect(page.locator('#alumni')).toContainText('Sample Alumnus');
    await expect(page.locator('#alumni')).not.toContainText('TODO');
    await expect(page.locator('#faq')).toHaveCount(0);
  });

  test('ends with the JOIN scene', async ({ page }) => {
    await page.goto('/join');
    await expect(page.locator('#join h2')).toHaveText('Join');
    await expect(page.locator('#join .dsc-label').first()).toHaveText('(06) Join DSC');
  });
});
