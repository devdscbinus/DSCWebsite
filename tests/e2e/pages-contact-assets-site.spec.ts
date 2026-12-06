import { expect, test, type Page } from '@playwright/test';

// /contact, /assets and /about-site. Runs against the build with content fixtures
// (DSC_FIXTURES=1): /contact uses Cloudflare's always-pass Turnstile test key, and
// /assets shows the one visible fixture asset (stale). The form never sends email
// here: the Turnstile script is blocked and the route is mocked.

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

test.describe('/contact', () => {
  test.beforeEach(async ({ page }) => {
    await page.route('https://challenges.cloudflare.com/**', (route) => route.abort());
  });

  test('loads with one h1, indexable, enquiry types from site', async ({ page }) => {
    const errors = collectErrors(page);
    const response = await page.goto('/contact');
    expect(response?.status()).toBe(200);
    await expect(page).toHaveTitle('Contact · DSC BINUS');
    await expect(page.getByRole('heading', { level: 1 })).toHaveAccessibleName("Let's talk.");
    await expect(page.locator('meta[name="robots"][content*="noindex"]')).toHaveCount(0);
    const types = page.getByRole('group', { name: 'What is it about?' }).getByRole('radio');
    await expect(types).toHaveCount(5);
    await expect(page.getByRole('radio', { name: 'General' })).toBeChecked();
    await expect(page.locator('footer a[href="/contact"]')).toHaveCount(1);
    expect(await noHorizontalScroll(page)).toBeLessThanOrEqual(0);
    expect(errors.filter((e) => !e.includes('challenges.cloudflare.com'))).toEqual([]);
  });

  test('checks fields in the browser and focuses the first error', async ({ page }) => {
    let posted = false;
    await page.route('**/api/contact', (route) => {
      posted = true;
      return route.abort();
    });
    await page.goto('/contact');
    await page.getByRole('button', { name: 'Send message' }).click();
    await expect(page.getByLabel('Name', { exact: true })).toBeFocused();
    await expect(page.getByLabel('Name', { exact: true })).toHaveAttribute('aria-invalid', 'true');
    await expect(page.locator('#contact-name-error')).toHaveText('Enter your name.');
    await expect(page.locator('#contact-message-error')).toHaveText('Write at least a sentence.');
    expect(posted).toBe(false);

    await page.getByLabel('Name', { exact: true }).fill('Test Person');
    await expect(page.locator('#contact-name-error')).toHaveText('');
    await expect(page.getByLabel('Name', { exact: true })).not.toHaveAttribute('aria-invalid');
  });

  test('shows the route’s field errors and the success message', async ({ page }) => {
    let calls = 0;
    await page.route('**/api/contact', (route) => {
      calls++;
      return calls === 1
        ? route.fulfill({
            status: 422,
            json: {
              ok: false,
              error: 'invalid',
              fields: { email: 'Enter a valid email address.' },
              message: 'Your message could not be sent.',
            },
          })
        : route.fulfill({ status: 200, json: { ok: true, message: 'Thanks, it is on its way.' } });
    });
    await page.goto('/contact?type=Partnership');
    await expect(page.getByRole('radio', { name: 'Partnership' })).toBeChecked();
    await page.getByLabel('Name', { exact: true }).fill('Test Person');
    await page.getByLabel('Email', { exact: true }).fill('test@example.com');
    await page.getByLabel('Message', { exact: true }).fill('Hello, this is a test message.');
    await expect(page.locator('[data-count]')).toHaveText('30 / 5000');

    await page.getByRole('button', { name: 'Send message' }).click();
    await expect(page.locator('#contact-email-error')).toHaveText('Enter a valid email address.');
    await expect(page.getByRole('alert')).toHaveText('Your message could not be sent.');
    await expect(page.getByLabel('Email', { exact: true })).toBeFocused();

    await page.getByRole('button', { name: 'Send message' }).click();
    await expect(page.getByRole('heading', { name: 'Message sent' })).toBeFocused();
    await expect(page.getByText('Thanks, it is on its way.')).toBeVisible();
    await page.getByRole('button', { name: 'Send another message' }).click();
    await expect(page.getByLabel('Name', { exact: true })).toHaveValue('');
  });

  test('Partner with DSC preselects Partnership', async ({ page }) => {
    await page.goto('/contact');
    await page.getByRole('link', { name: 'Start a partnership enquiry' }).click();
    await expect(page.getByRole('radio', { name: 'Partnership' })).toBeChecked();
  });
});

test.describe('/assets', () => {
  test('is noindex and lists visible assets by category', async ({ page }) => {
    const errors = collectErrors(page);
    const response = await page.goto('/assets');
    expect(response?.status()).toBe(200);
    await expect(page).toHaveTitle('Digital assets · DSC BINUS');
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', /noindex/);
    await expect(page.getByRole('heading', { level: 1 })).toHaveAccessibleName(
      'Everything the club shares.',
    );
    // Hidden seed entries never show; the fixture does, under its category.
    await expect(page.getByText('Logo files')).toHaveCount(0);
    const other = page.getByRole('region', { name: /Other/ });
    await expect(other.getByRole('heading', { name: 'Sample Stale Asset' })).toBeVisible();
    await expect(other.getByText('May be out of date')).toBeVisible();
    await expect(other.getByText('Web Team lead')).toBeVisible();
    await expect(other.locator('time')).toHaveText('1 January 2025');
    const open = other.getByRole('link', { name: /Open Sample Stale Asset/ });
    await expect(open).toHaveAttribute('rel', 'noopener noreferrer');
    await expect(open).toHaveAttribute('target', '_blank');
    expect(await noHorizontalScroll(page)).toBeLessThanOrEqual(0);
    expect(errors).toEqual([]);
  });

  test('search and access filter announce the count and clear', async ({ page }) => {
    await page.goto('/assets');
    const rows = page.locator('[data-asset]:visible');
    const count = page.locator('[data-count]');
    await expect(rows).toHaveCount(1);

    await page.getByRole('button', { name: 'Members 0' }).click();
    await expect(rows).toHaveCount(0);
    await expect(count).toHaveText('Showing 0 items');
    await expect(page.getByText('Nothing matches that')).toBeVisible();

    await page.getByRole('button', { name: 'Clear search' }).click();
    await expect(rows).toHaveCount(1);

    await page.getByLabel('Search').fill('stale');
    await expect(rows).toHaveCount(1);
    await page.getByLabel('Search').fill('nothing like this');
    await expect(rows).toHaveCount(0);
  });
});

test.describe('/about-site', () => {
  test('shows the stack, the flow and how to report a problem', async ({ page }) => {
    const errors = collectErrors(page);
    const response = await page.goto('/about-site');
    expect(response?.status()).toBe(200);
    await expect(page).toHaveTitle('About this site · DSC BINUS');
    await expect(page.getByRole('heading', { level: 1 })).toHaveAccessibleName(
      'How this site is built.',
    );
    await expect(
      page.getByRole('table', { name: 'The tools this site is built with' }),
    ).toBeVisible();
    await expect(page.getByRole('cell', { name: 'Cloudflare Workers', exact: true })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Step 4: Live' })).toBeAttached();
    await expect(page.getByRole('link', { name: /Report on GitHub/ })).toHaveAttribute(
      'href',
      'https://github.com/devdscbinus/DSCWebsite/issues/new',
    );
    await expect(page.getByRole('link', { name: 'Email us instead' })).toHaveAttribute(
      'href',
      /^mailto:/,
    );
    expect(await noHorizontalScroll(page)).toBeLessThanOrEqual(0);
    expect(errors).toEqual([]);
  });
});
