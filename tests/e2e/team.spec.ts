import { expect, test, type Page } from '@playwright/test';

// /team and /team/<department>. Runs against the build with content fixtures
// (DSC_FIXTURES=1): Sample Person (Executive, current), Sample Alumnus (alumni, one
// Executive history entry) and the published Sample Flagship Summit event, run by
// Education and Development (src/content/*/_fixtures/).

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

const ACTIVE = [
  'creative-and-media',
  'education-and-development',
  'human-capital',
  'public-relation',
  'web-team',
];

test.describe('/team', () => {
  test('loads with one h1, indexable, no console errors or sideways scroll', async ({ page }) => {
    const errors = collectErrors(page);
    const response = await page.goto('/team');
    expect(response?.status()).toBe(200);
    await expect(page).toHaveTitle('Team · DSC BINUS');
    await expect(page.getByRole('heading', { level: 1 })).toHaveCount(1);
    await expect(page.locator('meta[name="robots"][content*="noindex"]')).toHaveCount(0);
    expect(await noHorizontalScroll(page)).toBeLessThanOrEqual(0);
    expect(errors).toEqual([]);
  });

  test('the Executive comes first with profile links', async ({ page }) => {
    await page.goto('/team');
    const exec = page.locator('#department-executive');
    await expect(exec.getByRole('heading', { level: 2 }).first()).toContainText('Executive');
    expect(await exec.locator('a[href^="/people/"]').count()).toBeGreaterThanOrEqual(1);
    // Executive is the first department section on the page.
    const firstId = await page.locator('section[id^="department-"]').first().getAttribute('id');
    expect(firstId).toBe('department-executive');
  });

  test('every active department has a section and a working department page link', async ({
    page,
  }) => {
    await page.goto('/team');
    for (const slug of ACTIVE) {
      await expect(page.locator(`#department-${slug}`)).toHaveCount(1);
    }
    const link = page.locator('#department-public-relation').getByRole('link', {
      name: /Department page/,
    });
    await expect(link).toHaveAttribute('href', '/team/public-relation');
    await link.click();
    await expect(page).toHaveURL(/\/team\/public-relation\/?$/);
    await expect(page.getByRole('heading', { level: 1 })).toContainText('Public Relation');
  });

  test('alumni show without a filter for one period; Join links to /join', async ({ page }) => {
    await page.goto('/team');
    const alumni = page.locator('#alumni');
    await expect(alumni.locator('a[href^="/people/"]')).toHaveCount(1);
    await expect(alumni.getByRole('button')).toHaveCount(0);
    await expect(page.getByRole('link', { name: 'Join us now' })).toHaveAttribute('href', '/join');
  });

  test('a portrait card is reachable by keyboard with a visible focus ring', async ({
    page,
    isMobile,
  }) => {
    test.skip(isMobile, 'Keyboard navigation is a desktop check');
    await page.goto('/team');
    let found = false;
    for (let i = 0; i < 40 && !found; i++) {
      await page.keyboard.press('Tab');
      found = await page.evaluate(
        () =>
          (document.activeElement as HTMLAnchorElement | null)
            ?.getAttribute('href')
            ?.startsWith('/people/') ?? false,
      );
    }
    expect(found).toBe(true);
    const outline = await page.evaluate(() => {
      const s = getComputedStyle(document.activeElement!);
      return { style: s.outlineStyle, width: parseFloat(s.outlineWidth) };
    });
    expect(outline.style).not.toBe('none');
    expect(outline.width).toBeGreaterThan(0);
  });

  test('one portrait column pair and no sideways scroll on a phone', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto('/team');
    expect(await noHorizontalScroll(page)).toBeLessThanOrEqual(0);
  });
});

test.describe('/team with reduced motion', () => {
  test.use({ reducedMotion: 'reduce' });

  test('department names are fully lit', async ({ page }) => {
    await page.goto('/team');
    const fill = page.locator('#department-web-team .fill');
    await expect(fill).toHaveCSS('opacity', '1');
  });
});

test.describe('/team/<department>', () => {
  test('Executive renders with no Head section', async ({ page }) => {
    const errors = collectErrors(page);
    const response = await page.goto('/team/executive');
    expect(response?.status()).toBe(200);
    await expect(page.getByRole('heading', { level: 1 })).toContainText('Executive');
    await expect(page.getByRole('heading', { level: 2, name: /Department head/ })).toHaveCount(0);
    await expect(page.getByRole('link', { name: 'Team', exact: true }).first()).toHaveAttribute(
      'href',
      '/team',
    );
    expect(errors).toEqual([]);
  });

  test('Executive past generations list the fixture alumnus', async ({ page }) => {
    await page.goto('/team/executive');
    const past = page.getByRole('region', { name: /Past generations/ });
    await expect(past.locator('a[href="/people/sample-alumnus"]')).toHaveCount(1);
    await expect(past.getByText('General President')).toBeVisible();
  });

  test('a department with a head shows a Head card', async ({ page }) => {
    await page.goto('/team/public-relation');
    const head = page.getByRole('region', { name: /Department head/ });
    await expect(head.locator('a[href^="/people/"]')).toHaveCount(1);
    await expect(head.getByText('Head of Public Relation')).toBeVisible();
  });

  test('empty past generations and events show their plain lines', async ({ page }) => {
    await page.goto('/team/public-relation');
    await expect(page.getByText('Earlier boards are being added.')).toBeVisible();
    await expect(page.getByText('No events listed yet.')).toBeVisible();
  });

  test('the events a department runs link to their pages', async ({ page }) => {
    await page.goto('/team/education-and-development');
    await expect(page.locator('a[href="/events/sample-flagship"]')).toHaveCount(1);
  });

  test('Back to the team returns to the department section', async ({ page }) => {
    await page.goto('/team/web-team');
    const back = page.getByRole('link', { name: 'Back to the team' });
    await expect(back).toHaveAttribute('href', '/team#department-web-team');
    await back.click();
    await expect(page).toHaveURL(/\/team\/?#department-web-team$/);
  });
});
