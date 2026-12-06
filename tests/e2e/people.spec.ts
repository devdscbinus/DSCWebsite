import { expect, test } from '@playwright/test';

// /people/<slug> Profiles. Runs against the build with content fixtures (DSC_FIXTURES=1):
// src/content/people/_fixtures/ (alumnus, contacts, no-contacts person), the publications
// fixtures (author sample-person) and the sample-flagship event (committee sample-person).

const noindex = 'meta[name="robots"][content*="noindex"]';

test.describe('indexable alumnus', () => {
  test('is indexable and shows only the contacts it keeps', async ({ page }) => {
    await page.goto('/people/sample-alumnus');
    await expect(page.locator(noindex)).toHaveCount(0);
    await expect(page.getByRole('heading', { level: 1 })).toHaveCount(1);
    await expect(page.locator('.chips')).toContainText('Alumni');

    const insta = page.locator('#main a[href="https://instagram.com/dsclub.binus"]');
    await expect(insta).toHaveCount(1);
    await expect(insta).toHaveAttribute('rel', /noopener/);
    await expect(insta).toHaveAttribute('rel', /noreferrer/);
    await expect(insta).toHaveAttribute('target', '_blank');

    await expect(page.locator('#main a[href^="https://line.me/"]')).toHaveCount(1);
    await expect(page.locator('#main a[href^="https://wa.me/"]')).toHaveCount(0);
  });
});

test.describe('person with contacts, not indexable', () => {
  test('has noindex, WhatsApp with a message and no disabled Instagram', async ({ page }) => {
    await page.goto('/people/sample-contacts');
    await expect(page.locator(noindex)).toHaveCount(1);
    await expect(page.locator('#main a[href^="https://wa.me/6280000000001?text="]')).toHaveCount(1);
    await expect(page.locator('#main a[href*="instagram.com"]')).toHaveCount(0);
    await expect(page.getByRole('heading', { name: 'Get in touch' })).toBeVisible();
  });
});

test.describe('person without contacts', () => {
  test('has noindex, no Get in touch and lists their record', async ({ page }) => {
    await page.goto('/people/sample-person');
    await expect(page.locator(noindex)).toHaveCount(1);
    await expect(page.getByRole('heading', { name: 'Get in touch' })).toHaveCount(0);
    await expect(page.locator('.chips')).toContainText('Current board');

    await expect(page.locator('.record a[href^="/research/"]').first()).toBeVisible();
    await expect(page.locator('.record a[href="/events/sample-flagship"]')).toHaveCount(1);
  });
});

test.describe('real seed person', () => {
  test('is noindex with no contact links', async ({ page }) => {
    await page.goto('/people/alexandro-theo');
    await expect(page.locator(noindex)).toHaveCount(1);
    await expect(
      page.locator(
        '#main a[href*="instagram.com"], #main a[href^="https://wa.me/"], #main a[href^="https://line.me/"]',
      ),
    ).toHaveCount(0);
    await expect(page.getByRole('heading', { level: 1 })).toHaveCount(1);
  });
});

test('the Committee module links a person to their Profile', async ({ page }) => {
  await page.goto('/events/sample-flagship');
  await expect(page.locator('#main a[href="/people/sample-person"]').first()).toBeVisible();
});
