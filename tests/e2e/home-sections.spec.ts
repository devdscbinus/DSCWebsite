import { expect, test, type Page } from '@playwright/test';

// Home section effects: stat replay, event cards, benefit links, alumni marquee.
// Runs against the build with content fixtures (DSC_FIXTURES=1), like home.spec.ts.

async function skipLoader(page: Page) {
  await page.addInitScript(() => sessionStorage.setItem('dsc-loader', '1'));
}

test.describe('home section effects', () => {
  test('a stat replays its count from the keyboard', async ({ page }) => {
    await skipLoader(page);
    await page.goto('/');
    const figure = page.locator('#numbers [data-count-to]').first();
    await figure.scrollIntoViewIfNeeded();
    await expect(figure).toHaveText('2022', { timeout: 6000 });

    const replay = page.getByRole('button', { name: 'Replay the Founded count' });
    await replay.focus();
    await page.keyboard.press('Enter');
    await expect(figure).not.toHaveText('2022', { timeout: 1000 });
    await expect(figure).toHaveText('2022', { timeout: 6000 });
    await page.keyboard.press('Space');
    await expect(figure).not.toHaveText('2022', { timeout: 1000 });
    await expect(figure).toHaveText('2022', { timeout: 6000 });
  });

  test('benefit rows link to /join and read their title once', async ({ page }) => {
    await skipLoader(page);
    await page.goto('/');
    const links = page.locator('#why-join .row a');
    await expect(links).toHaveCount(8);
    const hrefs = await links.evaluateAll((as) => as.map((a) => a.getAttribute('href')));
    expect(hrefs.every((h) => h === '/join')).toBe(true);
    await expect(links.first()).toHaveAccessibleName(/\S/);
    await expect(links.first().locator('[data-scramble-text]')).toHaveAttribute(
      'aria-hidden',
      'true',
    );
  });

  test('the event counter is a polite live region', async ({ page }) => {
    await skipLoader(page);
    await page.goto('/');
    const live = page.locator('#events [aria-live="polite"]');
    await expect(live).toBeAttached();
    await expect(live).toHaveText(/Event 1 of \d+/);
  });

  test('an event card uncovers its photo and lifts its text', async ({ page }) => {
    await skipLoader(page);
    await page.goto('/');
    const card = page.locator('#events [data-card]').first();
    await card.scrollIntoViewIfNeeded();
    await expect(card).toHaveAttribute('data-in', '', { timeout: 6000 });
    await expect(card.locator('.title')).toHaveCSS('opacity', '1', { timeout: 6000 });
    await expect
      .poll(
        () => card.locator('.photo').evaluate((el) => getComputedStyle(el, '::after').transform),
        { timeout: 6000 },
      )
      .toMatch(/matrix\(1, 0, 0, 0,/);
  });

  test('the alumni marquee is driven by the frame loop', async ({ page }) => {
    await skipLoader(page);
    await page.goto('/');
    const marquee = page.locator('#alumni [data-marquee]');
    await marquee.scrollIntoViewIfNeeded();
    await expect(marquee).toHaveAttribute('data-driven', '');
    await expect
      .poll(() => marquee.locator('.track').evaluate((el) => (el as HTMLElement).style.transform))
      .toMatch(/translateX\(-?\d/);
  });
});

test.describe('home section effects with reduced motion', () => {
  test.use({ reducedMotion: 'reduce' });

  test('final states show: counts, cards, marquee', async ({ page }) => {
    await page.goto('/');
    // Counts are final; with nothing counting, the replay buttons are hidden.
    await expect(page.locator('#numbers [data-count-to]').first()).toHaveText('2022');
    const replays = page.locator('#numbers .replay');
    expect(await replays.count()).toBeGreaterThan(0);
    for (const b of await replays.all()) await expect(b).toBeHidden();

    // Event cards are all there, uncovered, with their text showing.
    const cards = page.locator('#events [data-card]');
    expect(await cards.count()).toBeGreaterThan(0);
    for (const card of await cards.all()) {
      await expect(card).toBeVisible();
      await expect(card.locator('.meta')).toHaveCSS('opacity', '1');
      await expect(card.locator('.title')).toHaveCSS('opacity', '1');
    }
    const cover = await cards
      .first()
      .locator('.photo')
      .evaluate((el) => getComputedStyle(el, '::after').transform);
    expect(cover).toMatch(/matrix\(1, 0, 0, 0,/);

    // The marquee is a static wrapped list.
    const track = page.locator('#alumni .marquee .track');
    await expect(track).toHaveCSS('animation-name', 'none');
    await expect(track).toHaveCSS('flex-wrap', 'wrap');
    await expect(page.locator('#alumni .marquee')).not.toHaveAttribute('data-driven', '');
  });
});
