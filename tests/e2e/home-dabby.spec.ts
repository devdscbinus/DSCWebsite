import { expect, test, type Page } from '@playwright/test';

// Home: Dabby's aura, poke burst and footer waypoint. Runs against the build with
// content fixtures (DSC_FIXTURES=1), like home.spec.ts. The flight needs >= 1280px.

async function skipLoader(page: Page) {
  await page.addInitScript(() => sessionStorage.setItem('dsc-loader', '1'));
}

const poke = (page: Page) => page.getByRole('button', { name: 'Poke Dabby, the DSC mascot' });

test.describe('Dabby aura and burst', () => {
  test.skip(({ viewport }) => (viewport?.width ?? 0) < 1280, 'flight is for wide screens');

  test('the aura wraps him, is decorative and never takes a click', async ({ page }) => {
    await skipLoader(page);
    await page.goto('/');
    const aura = page.locator('[data-aura]');
    await expect(aura).toHaveAttribute('aria-hidden', 'true');
    await expect(aura).toHaveCSS('pointer-events', 'none');
    await expect(aura.locator('.ring').first()).toBeVisible();
    // The rings turn.
    await expect(aura.locator('.r1')).toHaveCSS('animation-name', 'aura-spin');
  });

  test('a keyboard poke announces the fact and bursts, then the burst is removed', async ({
    page,
  }) => {
    await skipLoader(page);
    await page.goto('/');
    await page.locator('#numbers').scrollIntoViewIfNeeded();
    await poke(page).focus();
    await page.keyboard.press('Enter');
    await expect(page.locator('[data-said]')).toHaveText(/DSC started in 2022/);
    await expect(page.locator('[data-burst] i')).toHaveCount(40);
    await expect(page.locator('[data-burst]')).toHaveAttribute('aria-hidden', 'true');
    await expect(page.locator('[data-burst] i')).toHaveCount(0, { timeout: 4000 });
  });

  test('at the footer he says the closing line and stays clear of its links', async ({ page }) => {
    await skipLoader(page);
    await page.goto('/');
    await page.evaluate(() => scrollTo(0, document.documentElement.scrollHeight));
    await expect(page.locator('[data-bubble]')).toHaveText('See you at the next event!', {
      timeout: 8000,
    });
    // Let him settle, then check he does not cover any footer link or the base row.
    await page.waitForTimeout(2500);
    const box = await poke(page).locator('img').boundingBox();
    expect(box).not.toBeNull();
    const targets = await page
      .locator('.site-footer a, .site-footer .base')
      .evaluateAll((els) => els.map((el) => el.getBoundingClientRect().toJSON()));
    for (const t of targets) {
      const overlap =
        box!.x < t.x + t.width &&
        box!.x + box!.width > t.x &&
        box!.y < t.y + t.height &&
        box!.y + box!.height > t.y;
      expect(overlap, `Dabby covers a footer target at ${t.x},${t.y}`).toBe(false);
    }
  });
});

test.describe('Dabby with reduced motion', () => {
  test.use({ reducedMotion: 'reduce' });

  test('no aura animation and no burst; the poke still announces the fact', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('html')).toHaveClass(/static/);
    await expect(page.locator('[data-aura]')).toBeHidden();
    await page.locator('#numbers').scrollIntoViewIfNeeded();
    await poke(page).focus();
    await page.keyboard.press('Enter');
    await expect(page.locator('[data-said]')).toHaveText(/DSC started in 2022/);
    await expect(page.locator('[data-burst] i')).toHaveCount(0);
    await expect(page.locator('[data-burst]')).toBeHidden();
  });
});
